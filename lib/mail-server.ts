import { Resend } from "resend"
import { createClient as createServerSupabase } from "@/lib/supabase/server"
import { createClient as createSupabaseAdmin, type SupabaseClient } from "@supabase/supabase-js"
import { normalizeSubject, parseEmailAddress, stripHtml, type EmailAttachmentMeta } from "@/lib/mail"

export function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY
  return apiKey ? new Resend(apiKey) : null
}

export function getServiceRoleClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) return null
  return createSupabaseAdmin(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

export async function requireAdminSession() {
  const supabase = await createServerSupabase()
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return { error: "Unauthorized", status: 401 as const, supabase, user: null }
  }

  const { data: adminUser } = await supabase
    .from("admin_users")
    .select("id, full_name, email")
    .eq("id", user.id)
    .maybeSingle()

  if (!adminUser) {
    return { error: "Forbidden: Admin access required", status: 403 as const, supabase, user: null }
  }

  return { error: null, status: 200 as const, supabase, user: adminUser }
}

export async function ingestInboundResendEmail(
  emailId: string,
  supabase: SupabaseClient
): Promise<{ imported: boolean; threadId?: string; messageId?: string; reason?: string }> {
  const resend = getResendClient()
  if (!resend) {
    return { imported: false, reason: "RESEND_API_KEY is not configured" }
  }

  // Idempotency check
  const { data: existing } = await supabase
    .from("email_messages")
    .select("id, thread_id")
    .eq("resend_email_id", emailId)
    .maybeSingle()

  if (existing) {
    return { imported: false, threadId: existing.thread_id, messageId: existing.id, reason: "Already ingested" }
  }

  const { data: emailData, error: resendErr } = await resend.emails.receiving.get(emailId)
  if (resendErr || !emailData) {
    throw new Error(resendErr?.message || `Failed to retrieve received email ${emailId}`)
  }

  const parsedFrom = parseEmailAddress(emailData.from)
  const subject = emailData.subject || "(No Subject)"
  const rawHtml = emailData.html || null
  const rawText = emailData.text || (rawHtml ? stripHtml(rawHtml) : "")
  const snippet = (rawText || subject).slice(0, 180)
  const rfcMessageId = emailData.message_id || emailData.headers?.["message-id"] || emailData.headers?.["Message-ID"] || null
  const inReplyTo = emailData.headers?.["in-reply-to"] || emailData.headers?.["In-Reply-To"] || null
  const referencesHeader = emailData.headers?.["references"] || emailData.headers?.["References"] || ""

  // Find existing thread by In-Reply-To / References
  let threadId: string | null = null
  const candidateMsgIds = [inReplyTo, ...referencesHeader.split(/\s+/)].filter(Boolean) as string[]

  if (candidateMsgIds.length > 0) {
    const { data: matchedMsg } = await supabase
      .from("email_messages")
      .select("thread_id")
      .in("rfc_message_id", candidateMsgIds)
      .limit(1)
      .maybeSingle()

    if (matchedMsg?.thread_id) {
      threadId = matchedMsg.thread_id
    }
  }

  // Fallback: match by participant_email + normalized subject
  if (!threadId) {
    const normSub = normalizeSubject(subject)
    const { data: candidateThreads } = await supabase
      .from("email_threads")
      .select("id, subject")
      .eq("participant_email", parsedFrom.email)
      .order("last_message_at", { ascending: false })
      .limit(10)

    const match = candidateThreads?.find((t) => normalizeSubject(t.subject) === normSub)
    if (match) {
      threadId = match.id
    }
  }

  // Match platform user if registered
  const { data: linkedUser } = await supabase
    .from("users")
    .select("id, full_name")
    .eq("email", parsedFrom.email)
    .maybeSingle()

  if (!threadId) {
    const { data: newThread, error: threadError } = await supabase
      .from("email_threads")
      .insert({
        subject,
        participant_email: parsedFrom.email,
        participant_name: parsedFrom.name || linkedUser?.full_name || null,
        linked_user_id: linkedUser?.id || null,
        folder: "inbox",
        is_unread: true,
        is_starred: false,
        snippet,
        last_message_at: emailData.created_at || new Date().toISOString(),
      })
      .select("id")
      .single()

    if (threadError || !newThread) {
      throw new Error(threadError?.message || "Failed to create email thread")
    }
    threadId = newThread.id
  } else {
    await supabase
      .from("email_threads")
      .update({
        folder: "inbox",
        is_unread: true,
        snippet,
        last_message_at: emailData.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", threadId)
  }

  // Store inbound attachments in private email-attachments bucket (best effort)
  const storedAttachments: EmailAttachmentMeta[] = []
  for (const att of emailData.attachments || []) {
    const meta: EmailAttachmentMeta = {
      filename: att.filename || "attachment",
      contentType: att.content_type || "application/octet-stream",
      size: att.size || 0,
      resendAttachmentId: att.id,
    }

    try {
      const { data: attDetail } = await resend.emails.receiving.attachments.get({
        emailId,
        id: att.id,
      })
      if (attDetail?.download_url) {
        const res = await fetch(attDetail.download_url)
        if (res.ok) {
          const buf = Buffer.from(await res.arrayBuffer())
          const safeName = (att.filename || "file").replace(/[^a-zA-Z0-9._-]/g, "_")
          const path = `inbound/${threadId}/${Date.now()}-${safeName}`
          const { error: upErr } = await supabase.storage
            .from("email-attachments")
            .upload(path, buf, { contentType: meta.contentType, upsert: false })
          if (!upErr) {
            meta.storagePath = path
          }
        }
      }
    } catch (attErr) {
      console.warn("Attachment sync warning:", attErr)
    }

    storedAttachments.push(meta)
  }

  const { data: insertedMessage, error: msgError } = await supabase
    .from("email_messages")
    .insert({
      thread_id: threadId,
      direction: "inbound",
      resend_email_id: emailId,
      rfc_message_id: rfcMessageId,
      in_reply_to: inReplyTo,
      from_address: parsedFrom.email,
      from_name: parsedFrom.name || linkedUser?.full_name || null,
      to_addresses: emailData.to || [],
      cc_addresses: emailData.cc || [],
      bcc_addresses: emailData.bcc || [],
      reply_to: emailData.reply_to?.[0] || parsedFrom.email,
      subject,
      html_body: rawHtml,
      text_body: rawText,
      status: "received",
      attachments: storedAttachments,
      created_at: emailData.created_at || new Date().toISOString(),
    })
    .select("id")
    .single()

  if (msgError) {
    throw new Error(msgError.message)
  }

  return { imported: true, threadId: threadId || undefined, messageId: insertedMessage?.id }
}
