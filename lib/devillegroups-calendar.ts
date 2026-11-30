import https from "node:https"
import zlib from "node:zlib"
import { addDays, addMonths, format, parseISO, subMonths } from "date-fns"

const CALENDAR_ORIGIN = "https://www.devillegroups.com"
const CALENDAR_BASE = `${CALENDAR_ORIGIN}/calendar`
const PUBLIC_VILLA_ORIGIN = "https://www.poolvillapattaya.co.th"

/**
 * De Ville Groups ตอบ 403 ถ้าคำขอไม่เหมือนเบราว์เซอร์ที่เปิดปฏิทินของตัวเอง
 * `fetch` ของ Next ทิ้ง Referer / User-Agent ได้ และ IPv6 ของโฮสต์นี้เอื้อมไม่ถึงจาก Vercel
 * เลยยิงผ่าน https ของ Node แบบ IPv4 พร้อมหัวของเบราว์เซอร์
 */
const UPSTREAM_REFERER = `${CALENDAR_BASE}/`
const BROWSER_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"

const httpsAgent = new https.Agent({ keepAlive: true, maxSockets: 4 })

type UpstreamResult = {
  status: number
  body: string
  cookies: string[]
}

function requestUpstream(
  url: string,
  options: {
    method?: "GET" | "POST"
    headers?: Record<string, string>
    body?: string
    timeoutMs?: number
  } = {}
): Promise<UpstreamResult> {
  return new Promise((resolve, reject) => {
    const req = https.request(
      url,
      {
        method: options.method ?? "GET",
        agent: httpsAgent,
        timeout: options.timeoutMs ?? 5_000,
        headers: {
          Accept: "application/json, text/javascript, */*; q=0.01",
          "Accept-Language": "th-TH,th;q=0.9,en;q=0.8",
          Referer: UPSTREAM_REFERER,
          "User-Agent": BROWSER_UA,
          "X-Requested-With": "XMLHttpRequest",
          ...options.headers,
        },
      },
      (res) => {
        const chunks: Buffer[] = []
        res.on("data", (chunk: Buffer) => chunks.push(chunk))
        res.on("end", () => {
          const raw = res.headers["set-cookie"] ?? []
          const cookies = (Array.isArray(raw) ? raw : [raw]).map((cookie) => cookie.split(";")[0])
          let payload = Buffer.concat(chunks)
          const encoding = String(res.headers["content-encoding"] ?? "")
          if (encoding.includes("gzip") || (payload.length > 2 && payload[0] === 0x1f && payload[1] === 0x8b)) {
            try {
              payload = zlib.gunzipSync(payload)
            } catch {
              // ใช้ก้อนเดิมถ้าคลายบีบอัดไม่ได้
            }
          }
          resolve({
            status: res.statusCode ?? 0,
            body: payload.toString("utf8"),
            cookies,
          })
        })
      }
    )
    req.on("error", reject)
    req.on("timeout", () => req.destroy(new Error("upstream_timeout")))
    if (options.body) req.write(options.body)
    req.end()
  })
}

let sessionCookie = ""
let sessionAt = 0
let sessionPromise: Promise<string> | null = null

async function ensureSession(propertyId: string): Promise<string> {
  if (sessionCookie && Date.now() - sessionAt < 5 * 60_000) return sessionCookie
  if (!sessionPromise) {
    sessionPromise = (async () => {
      try {
        const page = await requestUpstream(
          `${CALENDAR_BASE}/?s=${encodeURIComponent(propertyId)}`,
          { headers: { Accept: "text/html,application/xhtml+xml" } }
        )
        sessionCookie = page.cookies.filter(Boolean).join("; ")
        sessionAt = Date.now()
      } catch {
        sessionCookie = ""
      } finally {
        sessionPromise = null
      }
      return sessionCookie
    })()
  }
  return sessionPromise
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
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

async function fetchJson<T>(url: string, propertyId: string, attempts = 2): Promise<T> {
  let lastStatus = 0
  for (let attempt = 0; attempt < attempts; attempt++) {
    if (attempt > 0) {
      sessionCookie = ""
      sessionAt = 0
      await delay(400 * attempt)
    }
    const cookie = await ensureSession(propertyId)
    let result: UpstreamResult
    try {
      result = await requestUpstream(url, {
        headers: cookie ? { Cookie: cookie } : {},
      })
    } catch {
      lastStatus = 0
      continue
    }
    lastStatus = result.status
    if (result.status === 200) {
      try {
        return JSON.parse(result.body) as T
      } catch {
        throw new Error("upstream_unavailable")
      }
    }
    if (result.status !== 403 && result.status !== 429 && result.status < 500) break
  }
  throw new Error(lastStatus ? `upstream_${lastStatus}` : "upstream_unavailable")
}

export async function fetchDevilegroupsProperty(
  propertyId: string
): Promise<DevilegroupsProperty | null> {
  try {
    const cookie = await ensureSession(propertyId)
    const result = await requestUpstream(`${CALENDAR_BASE}/getCalendars.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        ...(cookie ? { Cookie: cookie } : {}),
      },
      body: new URLSearchParams({ oid: propertyId }).toString(),
    })
    if (result.status !== 200) return null
    const data = JSON.parse(result.body) as { status?: string; dt?: DevilegroupsProperty[] }
    if (data.status !== "success" || !Array.isArray(data.dt) || data.dt.length === 0) {
      return null
    }
    return data.dt[0] ?? null
  } catch {
    return null
  }
}

export async function fetchDevilegroupsMonth(
  propertyId: string,
  month: string,
  attempts = 2
): Promise<DevilegroupsCalendarPayload> {
  const url = `${CALENDAR_BASE}/getBookings.php?hid=${encodeURIComponent(propertyId)}&day=${encodeURIComponent(month)}`
  const data = await fetchJson<DevilegroupsCalendarPayload>(url, propertyId, attempts)
  if (data.status !== "success" || !Array.isArray(data.dt)) {
    throw new Error("upstream_error")
  }
  return data
}

/** หน้าบ้านสาธารณะของ Deville ฝังปฏิทินเดือนปัจจุบันไว้ใน HTML แม้ API จะปิด */
export function bookedDaysFromVillaHtml(html: string, month: string): string[] | null {
  const normalized = html.replace(/\\+"/g, '"')
  const re = /"(\d{4}-\d{2}-\d{2})":\{[^{}]*?"kind":"([^"]+)"/g
  const booked: string[] = []
  let sawMonth = false
  for (const match of normalized.matchAll(re)) {
    const day = match[1]
    const kind = match[2]
    if (!day?.startsWith(`${month}-`)) continue
    sawMonth = true
    if (kind === "booking_confirmed" || kind === "booking_pending" || kind === "closed") {
      booked.push(day)
    }
  }
  return sawMonth ? [...new Set(booked)].sort() : null
}

async function fetchBookedDaysFromPublicPage(
  propertyId: string,
  month: string
): Promise<string[] | null> {
  const url = `${PUBLIC_VILLA_ORIGIN}/villas/${encodeURIComponent(propertyId)}`
  const headers = {
    Accept: "text/html,application/xhtml+xml",
    Referer: `${PUBLIC_VILLA_ORIGIN}/`,
  }
  try {
    const result = await requestUpstream(url, { headers })
    if (result.status === 200) {
      const parsed = bookedDaysFromVillaHtml(result.body, month)
      if (parsed !== null) return parsed
    }
  } catch {
    // ลอง fetch ปกติต่อ
  }
  try {
    const response = await fetch(url, { headers, cache: "no-store", redirect: "follow" })
    if (!response.ok) return null
    return bookedDaysFromVillaHtml(await response.text(), month)
  } catch {
    return null
  }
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

async function fetchBookedDaysFromDeville(propertyId: string, month: string): Promise<string[]> {
  const [previous, current, next] = calendarMonthsAround(month)
  const currentPayload = await fetchDevilegroupsMonth(propertyId, current, 1)
  const booked = new Set(expandOccupiedDays(currentPayload.dt))
  for (const target of [previous, next]) {
    try {
      const payload = await fetchDevilegroupsMonth(propertyId, target, 1)
      for (const day of expandOccupiedDays(payload.dt)) booked.add(day)
    } catch {
      // เดือนข้างเคียงใช้เติมช่วงที่คร่อมเดือนเท่านั้น
    }
  }
  return [...booked].sort()
}

const SNAPSHOT_URL =
  "https://raw.githubusercontent.com/nattaponggux1991-maker/Website-1/calendar-data/booking.json"

type CalendarSnapshot = {
  updatedAt?: string
  months?: Record<string, DevilegroupsCalendarPayload>
}

async function bookedDaysFromSnapshot(month: string): Promise<string[] | null> {
  const response = await fetch(`${SNAPSHOT_URL}?t=${Date.now()}`, { cache: "no-store" })
  if (!response.ok) return null
  const data = (await response.json()) as CalendarSnapshot
  const [previous, current, next] = calendarMonthsAround(month)
  const booked = new Set<string>()
  let sawCurrent = false
  for (const key of [previous, current, next]) {
    const payload = data.months?.[key]
    if (!payload || payload.status !== "success" || !Array.isArray(payload.dt)) continue
    if (key === current) sawCurrent = true
    for (const day of expandOccupiedDays(payload.dt)) booked.add(day)
  }
  return sawCurrent ? [...booked].sort() : null
}

export async function fetchBookedDaysForMonth(
  propertyId: string,
  month: string
): Promise<{ bookedDays: string[]; source: "live" | "snapshot" }> {
  try {
    const bookedDays = await fetchBookedDaysFromDeville(propertyId, month)
    return { bookedDays, source: "live" }
  } catch {
    const bookedDays = await bookedDaysFromSnapshot(month)
    if (bookedDays) return { bookedDays, source: "snapshot" }
    throw new Error("upstream_unavailable")
  }
}

async function fetchPublicVillaPage(propertyId: string): Promise<UpstreamResult> {
  const url = `${PUBLIC_VILLA_ORIGIN}/villas/${encodeURIComponent(propertyId)}`
  const headers = {
    Accept: "text/html,application/xhtml+xml",
    Referer: `${PUBLIC_VILLA_ORIGIN}/`,
  }
  try {
    return await requestUpstream(url, { headers })
  } catch {
    const response = await fetch(url, { headers, cache: "no-store", redirect: "follow" })
    return { status: response.status, body: await response.text(), cookies: [] }
  }
}
