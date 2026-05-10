import { mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import { NextResponse } from "next/server"
import ical from "node-ical"

import type { ICalMergedEventRow } from "@/lib/airbnb-ical-merge"
import { mergeIcalSnapshots, normalizedIcalUid } from "@/lib/airbnb-ical-merge"
import { getKvClient } from "@/lib/kv-store"
import { manualBookingToIcalEvent, readManualBookings } from "@/lib/manual-bookings"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const SERVER_SNAPSHOT_PATH = path.join(process.cwd(), ".cache", "airbnb-ical-merged.json")
const KV_AIRBNB_KEY = "bk:airbnb-ical:v1"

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

function isIcalEventRow(e: unknown): e is ICalMergedEventRow {
  return (
    e !== null &&
    typeof e === "object" &&
    typeof (e as ICalMergedEventRow).uid === "string" &&
    typeof (e as ICalMergedEventRow).start === "string" &&
    typeof (e as ICalMergedEventRow).end === "string" &&
    typeof (e as ICalMergedEventRow).dateOnly === "boolean"
  )
}

async function readServerSnapshot(): Promise<ICalMergedEventRow[]> {
  const kv = getKvClient()
  if (kv) {
    try {
      const raw = await kv.get(KV_AIRBNB_KEY)
      if (Array.isArray(raw)) return raw.filter(isIcalEventRow)
      return []
    } catch {
      return []
    }
  }
  try {
    const raw = await readFile(SERVER_SNAPSHOT_PATH, "utf8")
    const parsed = JSON.parse(raw) as { events?: unknown }
    if (!Array.isArray(parsed.events)) return []
    return parsed.events.filter(isIcalEventRow)
  } catch {
    return []
  }
}

async function writeServerSnapshot(events: ICalMergedEventRow[]) {
  const kv = getKvClient()
  if (kv) {
    try {
      await kv.set(KV_AIRBNB_KEY, events)
    } catch {
      /* ผ่านไปได้ — ครั้งหน้า fetch ใหม่จากต้นทาง */
    }
    return
  }
  try {
    await mkdir(path.dirname(SERVER_SNAPSHOT_PATH), { recursive: true })
    await writeFile(
      SERVER_SNAPSHOT_PATH,
      JSON.stringify({ updatedAt: new Date().toISOString(), events }),
      "utf8"
    )
  } catch {
    /* ระบบถาวรเช่น Vercel serverless ไม่มีการเขียนดิสก์ — merge ฝั่ง client ยังทำงาน */
  }
}

async function readManualEvents(): Promise<ICalMergedEventRow[]> {
  try {
    const list = await readManualBookings()
    return list.map(manualBookingToIcalEvent)
  } catch {
    return []
  }
}

function withManual(
  events: ICalMergedEventRow[],
  manual: ICalMergedEventRow[]
): ICalMergedEventRow[] {
  if (manual.length === 0) return events
  return mergeIcalSnapshots(events, manual)
}

export async function GET() {
  const url = process.env.AIRBNB_ICAL_URL?.trim()
  const manual = await readManualEvents()

  if (!url) {
    return NextResponse.json({
      configured: manual.length > 0,
      updatedAt: new Date().toISOString(),
      events: withManual([], manual),
    })
  }

  try {
    const res = await fetch(url, {
      headers: {
        Accept: "text/calendar,text/plain;q=0.9,*/*;q=0.8",
        "User-Agent": "BKLuxurySite/1.0 (booking calendar)",
      },
      cache: "no-store",
    })

    if (!res.ok) {
      const persisted = await readServerSnapshot()
      if (persisted.length > 0 || manual.length > 0) {
        return NextResponse.json({
          configured: true,
          updatedAt: new Date().toISOString(),
          events: withManual(persisted, manual),
        })
      }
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

    const fromFeed: ICalMergedEventRow[] = []

    for (const comp of Object.values(parsed)) {
      if (!comp || comp.type !== "VEVENT") continue
      const start = toJsDate(comp.start)
      if (!start) continue
      let end = toJsDate(comp.end)
      if (!end) end = new Date(start.getTime() + 86400000)
      const dateOnly = comp.datetype === "DATE" || comp.datetype === "date"

      const startISO = start.toISOString()
      const endISO = end.toISOString()

      fromFeed.push({
        uid: normalizedIcalUid(comp.uid, startISO, endISO, dateOnly),
        start: startISO,
        end: endISO,
        dateOnly,
        summary: summarize(comp.summary),
      })
    }

    fromFeed.sort((a, b) => Date.parse(a.start) - Date.parse(b.start))

    const persisted = await readServerSnapshot()
    const merged = mergeIcalSnapshots(persisted, fromFeed)
    await writeServerSnapshot(merged)

    return NextResponse.json({
      configured: true,
      updatedAt: new Date().toISOString(),
      events: withManual(merged, manual),
    })
  } catch {
    const persisted = await readServerSnapshot()
    if (persisted.length > 0 || manual.length > 0) {
      return NextResponse.json({
        configured: true,
        updatedAt: new Date().toISOString(),
        events: withManual(persisted, manual),
      })
    }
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
