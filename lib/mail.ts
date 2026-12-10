export interface EmailDesignConfig {
  badge?: string
  headline: string
  body: string
  highlightLabel?: string
  highlightValue?: string
  ctaLabel?: string
  ctaUrl?: string
  accentColor?: string
  footerNote?: string
}

export interface EmailAttachmentMeta {
  filename: string
  contentType: string
  size: number
  storagePath?: string
  resendAttachmentId?: string
}

export interface EmailThreadRecord {
  id: string
  subject: string
  participant_email: string
  participant_name: string | null
  linked_user_id: string | null
  folder: "inbox" | "sent" | "drafts" | "archive" | "trash"
  is_unread: boolean
  is_starred: boolean
  snippet: string | null
  last_message_at: string
  created_at: string
  updated_at: string
}

export interface EmailMessageRecord {
  id: string
  thread_id: string
  direction: "inbound" | "outbound"
  resend_email_id: string | null
  rfc_message_id: string | null
  in_reply_to: string | null
  from_address: string
  from_name: string | null
  to_addresses: string[]
  cc_addresses: string[]
  bcc_addresses: string[]
  reply_to: string | null
  subject: string
  html_body: string | null
  text_body: string | null
  status: string
  attachments: EmailAttachmentMeta[]
  sent_by_admin_id: string | null
  created_at: string
}

export interface EmailTemplateRecord {
  id: string
  name: string
  category: string
  subject: string
  design_json: EmailDesignConfig
  html_compiled: string
  is_system: boolean
  created_at: string
  updated_at: string
}

export const SENDER_IDENTITIES = [
  { label: "FXVelora Support <support@fxvelora.com>", email: "support@fxvelora.com", name: "FXVelora Support" },
  { label: "FXVelora Notifications <notifications@fxvelora.com>", email: "notifications@fxvelora.com", name: "FXVelora Notifications" },
  { label: "FXVelora Trading Desk <desk@fxvelora.com>", email: "desk@fxvelora.com", name: "FXVelora Trading Desk" },
  { label: "FXVelora Admin <admin@fxvelora.com>", email: "admin@fxvelora.com", name: "FXVelora Admin" },
]

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

export function stripHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim()
}

export function normalizeSubject(subject: string): string {
  return (subject || "")
    .replace(/^(re|fw|fwd)\s*:\s*/gi, "")
    .replace(/^(re|fw|fwd)\s*:\s*/gi, "")
    .trim()
    .toLowerCase()
}

export function parseEmailAddress(raw: string): { name: string | null; email: string } {
  const trimmed = (raw || "").trim()
  const match = trimmed.match(/^(?:"?([^"]*)"?\s*)?<([^<>@\s]+@[^<>@\s]+)>$/)
  if (match) {
    return {
      name: match[1]?.trim() || null,
      email: match[2].trim().toLowerCase(),
    }
  }
  return {
    name: null,
    email: trimmed.toLowerCase(),
  }
}

export function compileBrandedEmailHtml(design: EmailDesignConfig): string {
  const accent = /^#[0-9a-fA-F]{3,8}$/.test(design.accentColor || "") ? design.accentColor! : "#027801"
  const badgeHtml = design.badge
    ? `<p style="margin:0 0 12px;font-size:11px;font-weight:700;letter-spacing:1.5px;color:${accent};text-transform:uppercase;">${escapeHtml(design.badge)}</p>`
    : ""

  const bodyParagraphs = (design.body || "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map(
      (p) =>
        `<p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#475569;">${escapeHtml(p).replace(/\n/g, "<br/>")}</p>`
    )
    .join("")

  const highlightHtml =
    design.highlightLabel || design.highlightValue
      ? `<div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:16px 20px;margin:20px 0 24px;">
          ${design.highlightLabel ? `<p style="margin:0;font-size:11px;color:#166534;text-transform:uppercase;font-weight:700;">${escapeHtml(design.highlightLabel)}</p>` : ""}
          ${design.highlightValue ? `<p style="margin:4px 0 0;font-size:18px;font-weight:700;color:#0f172a;">${escapeHtml(design.highlightValue)}</p>` : ""}
        </div>`
      : ""

  const ctaHtml =
    design.ctaLabel && design.ctaUrl
      ? `<div style="margin:24px 0 8px;">
          <a href="${escapeHtml(design.ctaUrl)}" target="_blank" rel="noreferrer" style="display:inline-block;background:${accent};color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:13px 28px;border-radius:999px;">${escapeHtml(design.ctaLabel)}</a>
        </div>`
      : ""

  const footerNote =
    design.footerNote ||
    "Need assistance? Reply directly to this email or contact WhatsApp / Desk at +1 (425) 560-3050."

  return `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f4f6f9;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding:36px 16px;">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;">
          <tr>
            <td style="background:#00153a;padding:26px 32px;border-bottom:3px solid ${accent};">
              <span style="color:#ffffff;font-size:22px;font-weight:700;letter-spacing:1px;">FX<span style="color:#4ade80;">Velora</span></span>
              <span style="float:right;color:#94a3b8;font-size:11px;font-family:monospace;padding-top:6px;">fxvelora.com</span>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              ${badgeHtml}
              <h1 style="margin:0 0 16px;font-size:24px;line-height:1.25;color:#0f172a;">${escapeHtml(design.headline || "Message from FXVelora")}</h1>
              ${bodyParagraphs}
              ${highlightHtml}
              ${ctaHtml}
            </td>
          </tr>
          <tr>
            <td style="background:#f8fafc;padding:20px 32px;border-top:1px solid #e5e7eb;font-size:12px;line-height:1.5;color:#64748b;">
              <p style="margin:0 0 6px;">${escapeHtml(footerNote)}</p>
              <p style="margin:0;">&copy; ${new Date().getFullYear()} FX Velora LTD. &middot; <a href="https://fxvelora.com" style="color:${accent};text-decoration:none;">fxvelora.com</a></p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}
