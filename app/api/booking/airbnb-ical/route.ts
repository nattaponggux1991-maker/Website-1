import { randomUUID } from "node:crypto"

import { NextResponse } from "next/server"
import ical from "node-ical"

export const runtime = "nodejs"

function toJsDate(v: unknown): Date | null {
  if (v instanceof Date && !Number.isNaN(v.getTime())) return v
  return null
}

function summarize(val: unknown): string | null {
  if (!val || typeof val === "undefined") return null
  if (typeof val === "string") return val.trim() || null
  if (typeof val === "object" && val !== null && "val" in val) {
    const inner = (val as { val: unknown }).val
    return typeof inner === "string" ? inner.trim() || null : null
  }
  return null
}

export async function GET() {
  const url = process.env.AIRBNB_ICAL_URL?.trim()
  if (!url) {
    return NextResponse.json({
      configured: false,
      updatedAt: new Date().toISOString(),
      events: [],
    })
  }

  try {
    const res = await fetch(url, {
      headers: {
        Accept: "text/calendar,text/plain;q=0.9,*/*;q=0.8",
        "User-Agent": "BKLuxurySite/1.0 (booking calendar)",
      },
      next: { revalidate: 1800 },
    })

    if (!res.ok) {
      return NextResponse.json(
        {
          configured: true,
          updatedAt: new Date().toISOString(),
          events: [],
          error: "upstream_unavailable",
        },
        { status: 502 }
      )
    }

    const raw = await res.text()
    const parsed = ical.sync.parseICS(raw) as Record<string, Record<string, unknown>>

    type OutEvt = {
      uid: string
      start: string
      end: string
      dateOnly: boolean
      summary: string | null
    }

    const events: OutEvt[] = []

    for (const comp of Object.values(parsed)) {
      if (!comp || comp.type !== "VEVENT") continue
      const start = toJsDate(comp.start)
      if (!start) continue
      let end = toJsDate(comp.end)
      if (!end) end = new Date(start.getTime() + 86400000)

      events.push({
        uid: typeof comp.uid === "string" ? comp.uid : randomUUID(),
        start: start.toISOString(),
        end: end.toISOString(),
        dateOnly: comp.datetype === "DATE" || comp.datetype === "date",
        summary: summarize(comp.summary),
      })
    }

    events.sort((a, b) => Date.parse(a.start) - Date.parse(b.start))

    return NextResponse.json({
      configured: true,
      updatedAt: new Date().toISOString(),
      events,
    })
  } catch {
    return NextResponse.json(
      {
        configured: true,
        updatedAt: new Date().toISOString(),
        events: [],
        error: "parse_or_network",
      },
      { status: 502 }
    )
  }
}
