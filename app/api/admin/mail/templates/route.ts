import { NextResponse } from "next/server"
import { requireAdminSession } from "@/lib/mail-server"
import { compileBrandedEmailHtml, type EmailDesignConfig } from "@/lib/mail"

export async function GET() {
  try {
    const auth = await requireAdminSession()
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const { data, error } = await auth.supabase
      .from("email_templates")
      .select("*")
      .order("is_system", { ascending: false })
      .order("updated_at", { ascending: false })

    if (error) throw error
    return NextResponse.json({ templates: data || [] })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to fetch templates" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdminSession()
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const body = await request.json()
    const id = body.id ? String(body.id) : null
    const name = String(body.name || "").trim()
    const category = String(body.category || "custom").trim()
    const subject = String(body.subject || "").trim() || "Message from FXVelora"
    const designJson = (body.design_json || {}) as EmailDesignConfig
    const htmlCompiled = body.html_compiled
      ? String(body.html_compiled)
      : compileBrandedEmailHtml(designJson)

    if (!name) {
      return NextResponse.json({ error: "Template name is required" }, { status: 400 })
    }

    if (id) {
      const { data, error } = await auth.supabase
        .from("email_templates")
        .update({
          name,
          category,
          subject,
          design_json: designJson,
          html_compiled: htmlCompiled,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select("*")
        .single()

      if (error) throw error
      return NextResponse.json({ template: data })
    }

    const { data, error } = await auth.supabase
      .from("email_templates")
      .insert({
        name,
        category,
        subject,
        design_json: designJson,
        html_compiled: htmlCompiled,
        is_system: false,
        created_by: auth.user.id,
      })
      .select("*")
      .single()

    if (error) throw error
    return NextResponse.json({ template: data })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to save template" }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await requireAdminSession()
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get("id")
    if (!id) {
      return NextResponse.json({ error: "Template id is required" }, { status: 400 })
    }

    const { error } = await auth.supabase.from("email_templates").delete().eq("id", id)
    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to delete template" }, { status: 500 })
  }
}
