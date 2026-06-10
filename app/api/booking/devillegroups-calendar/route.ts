import { NextRequest, NextResponse } from "next/server"

import {
  fetchBookedDaysForMonth,
  fetchDevilegroupsProperty,
  isValidCalendarMonth,
} from "@/lib/devillegroups-calendar"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function readPropertyId(): string | null {
  const id = process.env.DEVILLEGROUPS_PROPERTY_ID?.trim()
  return id || null
}

export async function GET(req: NextRequest) {
  const propertyId = readPropertyId()
  const month = req.nextUrl.searchParams.get("month")?.trim() ?? ""

  if (!propertyId) {
    return NextResponse.json({
      configured: false,
      updatedAt: new Date().toISOString(),
      bookedDays: [] as string[],
    })
  }

  if (!isValidCalendarMonth(month)) {
    return NextResponse.json(
      {
        configured: true,
        propertyId,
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
      month,
      updatedAt: new Date().toISOString(),
      bookedDays,
      sourceUrl: `https://www.devillegroups.com/calendar/?s=${propertyId}`,
    })
  } catch {
    return NextResponse.json(
      {
        configured: true,
        propertyId,
        month,
        updatedAt: new Date().toISOString(),
        bookedDays: [] as string[],
        error: "upstream_unavailable",
      },
      { status: 502 }
    )
  }
}
