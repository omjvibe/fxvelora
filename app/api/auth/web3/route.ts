import { NextResponse } from "next/server"

export async function POST() {
  return NextResponse.json(
    { error: "Web3 authentication has changed. Refresh the page and try again." },
    { status: 410 },
  )
}
