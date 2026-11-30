import { NextRequest, NextResponse } from "next/server"

import {
  fetchBookedDaysForMonth,
  fetchDevilegroupsProperty,
  isValidCalendarMonth,
} from "@/lib/devillegroups-calendar"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"
export const preferredRegion = ["iad1"]

/** BK1 Luxury บน De Ville Groups — ใช้เมื่อไม่ได้ตั้ง DEVILLEGROUPS_PROPERTY_ID บนโฮสต์ */
const DEFAULT_PROPERTY_ID = "2835"

function readPropertyId(): string {
  const id = process.env.DEVILLEGROUPS_PROPERTY_ID?.trim()
  return id || DEFAULT_PROPERTY_ID
}

export async function GET(req: NextRequest) {
  const propertyId = readPropertyId()
  const month = req.nextUrl.searchParams.get("month")?.trim() ?? ""

  if (!isValidCalendarMonth(month)) {
    return NextResponse.json(
      {
        configured: true,
        propertyId,
        revision: "cal-5",
        updatedAt: new Date().toISOString(),
        bookedDays: [] as string[],
        error: "invalid_month",
      },
      { status: 400 }
    )
  }

  try {
    const [property, bookedDays] = await Promise.all([
      fetchDevilegroupsProperty(propertyId),
      fetchBookedDaysForMonth(propertyId, month),
    ])

    return NextResponse.json({
      configured: true,
      propertyId,
      propertyName: property?.name ?? null,
      revision: "cal-5",
      month,
      updatedAt: new Date().toISOString(),
      bookedDays,
      sourceUrl: `https://www.devillegroups.com/calendar/?s=${propertyId}`,
    })
  } catch (error) {
    console.error(
      "devillegroups calendar failed",
      error instanceof Error ? error.message : "unknown"
    )
    return NextResponse.json(
      {
        configured: true,
        propertyId,
        revision: "cal-5",
        month,
        updatedAt: new Date().toISOString(),
        bookedDays: [] as string[],
        detail: error instanceof Error ? error.message : "unknown",
        error: "upstream_unavailable",
      },
      { status: 502 }
    )
  }
}
