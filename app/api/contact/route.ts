import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { sendEmail, emailTemplates } from "@/lib/email"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const name = typeof body?.name === "string" ? body.name.trim() : ""
    const email = typeof body?.email === "string" ? body.email.trim() : ""
    const subject = typeof body?.subject === "string" ? body.subject.trim() : ""
    const message = typeof body?.message === "string" ? body.message.trim() : ""

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: "All fields (name, email, subject, message) are required." },
        { status: 400 }
      )
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 })
    }

    // If user is authenticated, also create a support_tickets record
    try {
      const supabase = await createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        await supabase.from("support_tickets").insert({
          user_id: user.id,
          subject,
          message,
          status: "open",
          priority: "normal",
        })
      }
    } catch (dbErr) {
      console.error("Optional ticket log error:", dbErr)
    }

    // Send email notification to support@fxvelora.com (non-fatal if Resend not configured)
    const template = emailTemplates.contactInquiry(name, email, subject, message)
    await sendEmail({
      to: "support@fxvelora.com",
      subject: template.subject,
      html: template.html,
      replyTo: email,
    })

    return NextResponse.json({
      success: true,
      message: "Your inquiry has been received. Our support team at support@fxvelora.com will respond shortly.",
    })
  } catch (error) {
    console.error("Contact form API error:", error)
    return NextResponse.json(
      { error: "Failed to submit your message. Please try again or email support@fxvelora.com." },
      { status: 500 }
    )
  }
}
