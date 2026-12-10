import { NextResponse } from "next/server"
import { requireAdminSession } from "@/lib/mail-server"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminSession()
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }
    const { id } = await params

    const { data: thread, error: threadErr } = await auth.supabase
      .from("email_threads")
      .select("*")
      .eq("id", id)
      .single()

    if (threadErr || !thread) {
      return NextResponse.json({ error: "Thread not found" }, { status: 404 })
    }

    const { data: messages, error: msgErr } = await auth.supabase
      .from("email_messages")
      .select("*")
      .eq("thread_id", id)
      .order("created_at", { ascending: true })

    if (msgErr) throw msgErr

    if (thread.is_unread) {
      await auth.supabase
        .from("email_threads")
        .update({ is_unread: false, updated_at: new Date().toISOString() })
        .eq("id", id)
    }

    return NextResponse.json({ thread: { ...thread, is_unread: false }, messages: messages || [] })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to load thread" }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminSession()
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }
    const { id } = await params
    const body = await request.json()

    const updates: Record<string, any> = { updated_at: new Date().toISOString() }
    if (typeof body.is_unread === "boolean") updates.is_unread = body.is_unread
    if (typeof body.is_starred === "boolean") updates.is_starred = body.is_starred
    if (typeof body.folder === "string" && ["inbox", "sent", "drafts", "archive", "trash"].includes(body.folder)) {
      updates.folder = body.folder
    }

    const { data, error } = await auth.supabase
      .from("email_threads")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single()

    if (error) throw error
    return NextResponse.json({ thread: data })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to update thread" }, { status: 500 })
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminSession()
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }
    const { id } = await params

    const { error } = await auth.supabase.from("email_threads").delete().eq("id", id)
    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to delete thread" }, { status: 500 })
  }
}
