import { NextResponse } from "next/server"

import {
  adminAuthAvailable,
  buildAdminCookieHeader,
  createAdminToken,
  verifyAdminPassword,
} from "@/lib/admin-auth"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function POST(req: Request) {
  if (!adminAuthAvailable()) {
    return NextResponse.json(
      {
        error: "ระบบแอดมินยังไม่ได้ตั้งค่า — กำหนด ADMIN_PASSWORD และ ADMIN_SECRET ใน environment ก่อน",
      },
      { status: 503 }
    )
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 })
  }

  const password =
    body && typeof body === "object" && "password" in body
      ? (body as { password?: unknown }).password
      : undefined

  if (!verifyAdminPassword(password)) {
    return NextResponse.json({ error: "รหัสผ่านไม่ถูกต้อง" }, { status: 401 })
  }

  const issued = createAdminToken()
  if (!issued) {
    return NextResponse.json(
      { error: "ออก session ไม่ได้ ตรวจสอบ ADMIN_SECRET" },
      { status: 500 }
    )
  }

  const isSecure = new URL(req.url).protocol === "https:"
  const cookie = buildAdminCookieHeader(issued.token, issued.expiresAt, isSecure)

  return NextResponse.json(
    { ok: true, expiresAt: issued.expiresAt.toISOString() },
    { status: 200, headers: { "Set-Cookie": cookie } }
  )
}
