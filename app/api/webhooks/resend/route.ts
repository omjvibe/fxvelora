import { NextResponse } from "next/server"
import { getResendClient, getServiceRoleClient, ingestInboundResendEmail } from "@/lib/mail-server"

export async function POST(request: Request) {
  try {
    const rawBody = await request.text()
    const resend = getResendClient()

    if (!resend) {
      return NextResponse.json({ error: "Resend not configured" }, { status: 500 })
    }

    const webhookSecret = process.env.RESEND_WEBHOOK_SECRET
    let event: any

    if (webhookSecret) {
      const svixId = request.headers.get("svix-id") || ""
      const svixTimestamp = request.headers.get("svix-timestamp") || ""
      const svixSignature = request.headers.get("svix-signature") || ""

      try {
        event = resend.webhooks.verify({
          payload: rawBody,
          headers: {
            id: svixId,
            timestamp: svixTimestamp,
            signature: svixSignature,
          },
          webhookSecret,
        })
      } catch (verifyErr: any) {
        console.error("Resend webhook signature verification failed:", verifyErr)
        return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 })
      }
    } else {
      return NextResponse.json(
        { error: "RESEND_WEBHOOK_SECRET is required to verify Resend webhooks" },
        { status: 500 }
      )
    }

    const supabase = getServiceRoleClient()
    if (!supabase) {
      return NextResponse.json(
        { error: "SUPABASE_SERVICE_ROLE_KEY is required for webhook ingestion" },
        { status: 500 }
      )
    }

    const eventType = event?.type as string
    const data = event?.data || {}

    if (eventType === "email.received" && data.email_id) {
      const result = await ingestInboundResendEmail(data.email_id, supabase)
      return NextResponse.json({ ok: true, eventType, ...result })
    }

    const statusMap: Record<string, string> = {
      "email.sent": "sent",
      "email.delivered": "delivered",
      "email.delivery_delayed": "delivery_delayed",
      "email.bounced": "bounced",
      "email.complained": "complained",
      "email.opened": "opened",
      "email.failed": "failed",
    }

    if (statusMap[eventType] && data.email_id) {
      await supabase
        .from("email_messages")
        .update({ status: statusMap[eventType] })
        .eq("resend_email_id", data.email_id)
    }

    return NextResponse.json({ ok: true, eventType })
  } catch (err: any) {
    console.error("Resend webhook handler error:", err)
    return NextResponse.json({ error: err.message || "Webhook error" }, { status: 500 })
  }
}
