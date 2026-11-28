import { addDays, addMonths, format, parseISO, subMonths } from "date-fns"

const CALENDAR_BASE = "https://www.devillegroups.com/calendar"

/**
 * De Ville Groups ตอบ 403 `forbidden` ถ้าคำขอไม่มี Referer จากโดเมนตัวเอง
 * ต้องส่งหัวนี้ทั้งตอนดึงรายการบ้านและตอนดึงวันจอง
 */
const UPSTREAM_REFERER = `${CALENDAR_BASE}/`

function upstreamHeaders(extra?: Record<string, string>): HeadersInit {
  return {
    Accept: "application/json",
    Referer: UPSTREAM_REFERER,
    "User-Agent": "BKLuxurySite/1.0 (booking calendar)",
    ...extra,
  }
}

export type DevilegroupsBookingRow = {
  chkin: string
  chkout: string
  night: number
  st: string
}

export type DevilegroupsCalendarPayload = {
  status: string
  dt: DevilegroupsBookingRow[]
  hld: DevilegroupsBookingRow[]
  fire: DevilegroupsBookingRow[]
  m: string
}

export type DevilegroupsProperty = {
  hid: string
  name: string
  imgs: string
}

const ISO_MONTH = /^\d{4}-\d{2}$/

export function isValidCalendarMonth(value: string): boolean {
  if (!ISO_MONTH.test(value)) return false
  const parsed = parseISO(`${value}-01`)
  return !Number.isNaN(parsed.getTime())
}

export function calendarMonthsAround(month: string): string[] {
  const base = parseISO(`${month}-01`)
  return [
    format(subMonths(base, 1), "yyyy-MM"),
    format(base, "yyyy-MM"),
    format(addMonths(base, 1), "yyyy-MM"),
  ]
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: upstreamHeaders(),
    cache: "no-store",
  })
  if (!res.ok) throw new Error("upstream_unavailable")
  return (await res.json()) as T
}

export async function fetchDevilegroupsProperty(
  propertyId: string
): Promise<DevilegroupsProperty | null> {
  const res = await fetch(`${CALENDAR_BASE}/getCalendars.php`, {
    method: "POST",
    headers: upstreamHeaders({
      "Content-Type": "application/x-www-form-urlencoded",
    }),
    body: new URLSearchParams({ oid: propertyId }),
    cache: "no-store",
  })
  if (!res.ok) return null
  const data = (await res.json()) as { status?: string; dt?: DevilegroupsProperty[] }
  if (data.status !== "success" || !Array.isArray(data.dt) || data.dt.length === 0) {
    return null
  }
  return data.dt[0] ?? null
}

export async function fetchDevilegroupsMonth(
  propertyId: string,
  month: string
): Promise<DevilegroupsCalendarPayload> {
  const url = `${CALENDAR_BASE}/getBookings.php?hid=${encodeURIComponent(propertyId)}&day=${encodeURIComponent(month)}`
  const data = await fetchJson<DevilegroupsCalendarPayload>(url)
  if (data.status !== "success" || !Array.isArray(data.dt)) {
    throw new Error("upstream_error")
  }
  return data
}

/** วันที่ checkout ไม่นับเป็นจอง — ตรงกับปฏิทิน De Ville Groups */
function expandOccupiedDays(rows: DevilegroupsBookingRow[]): string[] {
  const days: string[] = []
  for (const row of rows) {
    if (row.st === "waiting") continue
    let cur = parseISO(row.chkin)
    const end = parseISO(row.chkout)
    if (Number.isNaN(cur.getTime()) || Number.isNaN(end.getTime())) continue
    while (cur < end) {
      days.push(format(cur, "yyyy-MM-dd"))
      cur = addDays(cur, 1)
    }
  }
  return days
}

export async function fetchBookedDaysForMonth(
  propertyId: string,
  month: string
): Promise<string[]> {
  const months = calendarMonthsAround(month)
  const payloads = await Promise.all(
    months.map((m) => fetchDevilegroupsMonth(propertyId, m))
  )
  const booked = new Set<string>()
  for (const payload of payloads) {
    for (const day of expandOccupiedDays(payload.dt)) {
      booked.add(day)
    }
  }
  return [...booked].sort()
}
