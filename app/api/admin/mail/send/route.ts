import { NextResponse } from "next/server"
import { getResendClient, requireAdminSession } from "@/lib/mail-server"
import { parseEmailAddress, SENDER_IDENTITIES, stripHtml, type EmailAttachmentMeta } from "@/lib/mail"

function parseAddressList(input: unknown): string[] {
  if (Array.isArray(input)) {
    return input.map((v) => String(v).trim()).filter(Boolean)
  }
  if (typeof input === "string") {
    return input
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean)
  }
  return []
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdminSession()
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }
    const { supabase, user: adminUser } = auth

    const body = await request.json()
    const mode = (body.mode as "compose" | "reply" | "forward") || "compose"
    const saveAsDraft = Boolean(body.saveAsDraft)
    const threadIdInput = body.threadId ? String(body.threadId) : null
    const draftMessageId = body.draftMessageId ? String(body.draftMessageId) : null

    const senderIdentity =
      SENDER_IDENTITIES.find((s) => s.email === body.fromEmail) || SENDER_IDENTITIES[0]
    const fromHeader = `${senderIdentity.name} <${senderIdentity.email}>`

    const toList = parseAddressList(body.to)
    const ccList = parseAddressList(body.cc)
    const bccList = parseAddressList(body.bcc)
    const subject = String(body.subject || "").trim() || "(No Subject)"
    const htmlBody = body.html ? String(body.html) : null
    const textBody = body.text ? String(body.text) : htmlBody ? stripHtml(htmlBody) : ""
    const inReplyTo = body.inReplyTo ? String(body.inReplyTo) : null
    const references = body.references ? String(body.references) : null

    const rawAttachments = Array.isArray(body.attachments) ? body.attachments : []

    if (!saveAsDraft && toList.length === 0) {
      return NextResponse.json({ error: "At least one recipient (To) is required." }, { status: 400 })
    }

    if (!saveAsDraft && !htmlBody && !textBody) {
      return NextResponse.json({ error: "Email body cannot be empty." }, { status: 400 })
    }

    // Prepare attachments for Resend & Supabase Storage
    const resendAttachments: Array<{ filename: string; content: Buffer; contentType?: string }> = []
    const storedAttachments: EmailAttachmentMeta[] = []

    for (const att of rawAttachments) {
      if (att?.storagePath && !att?.contentBase64) {
        // Forwarding an existing stored attachment
        const { data: fileBlob, error: dlErr } = await supabase.storage
          .from("email-attachments")
          .download(String(att.storagePath))
        if (!dlErr && fileBlob) {
          const buf = Buffer.from(await fileBlob.arrayBuffer())
          const filename = String(att.filename || "attachment")
          const contentType = String(att.contentType || "application/octet-stream")
          resendAttachments.push({ filename, content: buf, contentType })
          storedAttachments.push({
            filename,
            contentType,
            size: buf.length,
            storagePath: String(att.storagePath),
          })
        }
        continue
      }

      if (att?.filename && att?.contentBase64) {
        const buf = Buffer.from(String(att.contentBase64), "base64")
        const filename = String(att.filename)
        const contentType = String(att.contentType || "application/octet-stream")
        resendAttachments.push({ filename, content: buf, contentType })
        storedAttachments.push({
          filename,
          contentType,
          size: buf.length,
        })
      }
    }

    // Send via Resend if not draft
    let resendEmailId: string | null = null
    if (!saveAsDraft) {
      const resend = getResendClient()
      if (!resend) {
        return NextResponse.json({ error: "RESEND_API_KEY is not configured in environment." }, { status: 500 })
      }

      const headers: Record<string, string> = {}
      if (inReplyTo) headers["In-Reply-To"] = inReplyTo
      if (references) headers["References"] = references

      const basePayload = {
        from: fromHeader,
        to: toList,
        ...(ccList.length > 0 ? { cc: ccList } : {}),
        ...(bccList.length > 0 ? { bcc: bccList } : {}),
        replyTo: senderIdentity.email,
        subject,
        ...(Object.keys(headers).length > 0 ? { headers } : {}),
        ...(resendAttachments.length > 0 ? { attachments: resendAttachments } : {}),
      }

      const { data: sendData, error: sendErr } = await resend.emails.send(
        htmlBody
          ? { ...basePayload, html: htmlBody, ...(textBody ? { text: textBody } : {}) }
          : { ...basePayload, text: textBody }
      )

      if (sendErr) {
        console.error("Resend send error:", sendErr)
        return NextResponse.json({ error: sendErr.message || "Resend failed to send email" }, { status: 502 })
      }

      resendEmailId = sendData?.id || null
    }

    // Create or update thread
    const firstRecipient = toList[0] ? parseEmailAddress(toList[0]) : { name: null, email: "draft@fxvelora.com" }
    const snippet = (textBody || subject).slice(0, 180)
    let threadId = threadIdInput

    // Match platform user for recipient
    const { data: linkedUser } = await supabase
      .from("users")
      .select("id, full_name")
      .eq("email", firstRecipient.email)
      .maybeSingle()

    const nextFolder = saveAsDraft ? "drafts" : mode === "reply" ? "inbox" : "sent"

    if (!threadId || mode === "forward") {
      const { data: newThread, error: threadErr } = await supabase
        .from("email_threads")
        .insert({
          subject,
          participant_email: firstRecipient.email,
          participant_name: firstRecipient.name || linkedUser?.full_name || null,
          linked_user_id: linkedUser?.id || null,
          folder: saveAsDraft ? "drafts" : "sent",
          is_unread: false,
          is_starred: false,
          snippet,
          last_message_at: new Date().toISOString(),
        })
        .select("id")
        .single()

      if (threadErr || !newThread) {
        throw new Error(threadErr?.message || "Failed to create thread")
      }
      threadId = newThread.id
    } else {
      await supabase
        .from("email_threads")
        .update({
          folder: nextFolder,
          is_unread: false,
          snippet,
          last_message_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", threadId)
    }

    // Persist newly uploaded attachments into storage
    for (let i = 0; i < storedAttachments.length; i++) {
      const meta = storedAttachments[i]
      if (!meta.storagePath && resendAttachments[i]) {
        const safeName = meta.filename.replace(/[^a-zA-Z0-9._-]/g, "_")
        const path = `outbound/${threadId}/${Date.now()}-${safeName}`
        const { error: upErr } = await supabase.storage
          .from("email-attachments")
          .upload(path, resendAttachments[i].content, { contentType: meta.contentType, upsert: false })
        if (!upErr) {
          meta.storagePath = path
        }
      }
    }

    const generatedRfcId = resendEmailId ? `<${resendEmailId}@fxvelora.com>` : null
    const messagePayload = {
      thread_id: threadId,
      direction: "outbound" as const,
      resend_email_id: resendEmailId,
      rfc_message_id: generatedRfcId,
      in_reply_to: inReplyTo,
      from_address: senderIdentity.email,
      from_name: senderIdentity.name,
      to_addresses: toList,
      cc_addresses: ccList,
      bcc_addresses: bccList,
      reply_to: senderIdentity.email,
      subject,
      html_body: htmlBody,
      text_body: textBody,
      status: saveAsDraft ? "draft" : "sent",
      attachments: storedAttachments,
      sent_by_admin_id: adminUser.id,
    }

    let savedMessage: any
    if (draftMessageId) {
      const { data, error } = await supabase
        .from("email_messages")
        .update(messagePayload)
        .eq("id", draftMessageId)
        .select("*")
        .single()
      if (error) throw error
      savedMessage = data
    } else {
      const { data, error } = await supabase
        .from("email_messages")
        .insert(messagePayload)
        .select("*")
        .single()
      if (error) throw error
      savedMessage = data
    }

    return NextResponse.json({
      success: true,
      threadId,
      message: savedMessage,
      resendEmailId,
    })
  } catch (err: any) {
    console.error("Admin mail send error:", err)
    return NextResponse.json({ error: err.message || "Failed to send email" }, { status: 500 })
  }
}
