import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

import { isAdminRequest } from "@/lib/admin-auth"
import {
  applyUpdateToBooking,
  readManualBookings,
  validateUpdateInput,
  writeManualBookings,
} from "@/lib/manual-bookings"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  }

  const { id } = await ctx.params
  if (typeof id !== "string" || id.length === 0) {
    return NextResponse.json({ error: "invalid_id" }, { status: 400 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 })
  }

  const validation = validateUpdateInput(body)
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 })
  }

  const existing = await readManualBookings()
  const idx = existing.findIndex((b) => b.id === id)
  if (idx === -1) {
    return NextResponse.json({ error: "ไม่พบรายการจองที่ต้องการแก้ไข" }, { status: 404 })
  }

  const updated = applyUpdateToBooking(existing[idx], validation.value)
  const next = [...existing.slice(0, idx), updated, ...existing.slice(idx + 1)].sort((a, b) =>
    a.startDate.localeCompare(b.startDate)
  )
  await writeManualBookings(next)

  return NextResponse.json({ booking: updated, bookings: next })
}

export async function DELETE(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  }

  const { id } = await ctx.params
  if (typeof id !== "string" || id.length === 0) {
    return NextResponse.json({ error: "invalid_id" }, { status: 400 })
  }

  const existing = await readManualBookings()
  const next = existing.filter((b) => b.id !== id)
  if (next.length === existing.length) {
    return NextResponse.json({ error: "ไม่พบรายการจองที่ต้องการลบ" }, { status: 404 })
  }
  await writeManualBookings(next)
  return NextResponse.json({ ok: true, bookings: next })
}
