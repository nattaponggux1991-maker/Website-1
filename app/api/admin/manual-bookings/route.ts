import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

import { isAdminRequest } from "@/lib/admin-auth"
import {
  createManualBookingRecord,
  readManualBookings,
  validateCreateInput,
  writeManualBookings,
} from "@/lib/manual-bookings"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  }
  const bookings = await readManualBookings()
  return NextResponse.json({ bookings })
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "ข้อมูลไม่ถูกต้อง" }, { status: 400 })
  }

  const validation = validateCreateInput(body)
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 })
  }

  const existing = await readManualBookings()
  const newBooking = createManualBookingRecord(validation.value)

  const next = [...existing, newBooking].sort((a, b) =>
    a.startDate.localeCompare(b.startDate)
  )
  await writeManualBookings(next)

  return NextResponse.json({ booking: newBooking, bookings: next }, { status: 201 })
}
