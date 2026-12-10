import { NextResponse } from "next/server"
import { getResendClient, ingestInboundResendEmail, requireAdminSession } from "@/lib/mail-server"

export async function POST() {
  try {
    const auth = await requireAdminSession()
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const resend = getResendClient()
    if (!resend) {
      return NextResponse.json({ error: "RESEND_API_KEY is not configured" }, { status: 500 })
    }

    const { data: listData, error: listErr } = await resend.emails.receiving.list({ limit: 25 })
    if (listErr) {
      return NextResponse.json(
        {
          error:
            listErr.message ||
            "Unable to fetch received emails from Resend. Ensure Receiving is enabled on your fxvelora.com domain in Resend.",
        },
        { status: 502 }
      )
    }

    const items = listData?.data || []
    let importedCount = 0

    for (const item of items) {
      try {
        const res = await ingestInboundResendEmail(item.id, auth.supabase)
        if (res.imported) importedCount++
      } catch (itemErr) {
        console.warn(`Skipping inbound email ${item.id}:`, itemErr)
      }
    }

    return NextResponse.json({
      success: true,
      scanned: items.length,
      imported: importedCount,
    })
  } catch (err: any) {
    console.error("Admin mail sync error:", err)
    return NextResponse.json({ error: err.message || "Failed to sync inbox" }, { status: 500 })
  }
}
