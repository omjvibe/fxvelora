import { NextResponse } from "next/server"
import { requireAdminSession } from "@/lib/mail-server"

export async function GET(request: Request) {
  try {
    const auth = await requireAdminSession()
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    const { searchParams } = new URL(request.url)
    const path = searchParams.get("path")
    const filename = searchParams.get("filename") || "attachment"

    if (!path) {
      return NextResponse.json({ error: "Missing attachment path" }, { status: 400 })
    }

    const { data, error } = await auth.supabase.storage
      .from("email-attachments")
      .download(path)

    if (error || !data) {
      return NextResponse.json({ error: error?.message || "Attachment not found" }, { status: 404 })
    }

    const arrayBuffer = await data.arrayBuffer()
    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": data.type || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${filename.replace(/"/g, "")}"`,
      },
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to download attachment" }, { status: 500 })
  }
}
