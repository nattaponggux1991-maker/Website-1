import { NextResponse } from "next/server"

import { buildAdminCookieHeader } from "@/lib/admin-auth"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(req: Request) {
  const isSecure = new URL(req.url).protocol === "https:"
  const cookie = buildAdminCookieHeader("", null, isSecure)
  return NextResponse.json(
    { ok: true },
    { status: 200, headers: { "Set-Cookie": cookie } }
  )
}
