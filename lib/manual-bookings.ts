import crypto from "node:crypto"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"

import type { ICalMergedEventRow } from "@/lib/airbnb-ical-merge"
import { getKvClient } from "@/lib/kv-store"
import {
  isValidManualBookingSource,
  manualBookingSourceLabel,
  type ManualBooking,
  type ManualBookingSource,
} from "@/lib/manual-bookings-shared"

export type { ManualBooking, ManualBookingSource } from "@/lib/manual-bookings-shared"
export {
  MANUAL_BOOKING_SOURCES,
  isValidManualBookingSource,
  manualBookingSourceLabel,
  formatPriceTHB,
} from "@/lib/manual-bookings-shared"

const STORAGE_PATH = path.join(process.cwd(), ".cache", "manual-bookings.json")
const KV_KEY = "bk:manual-bookings:v1"

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const PHONE_MAX = 40
const GUEST_NAME_MAX = 120
const NOTE_MAX = 500
const PRICE_MAX = 100_000_000

function isOptionalString(v: unknown): v is string | null | undefined {
  return v === null || v === undefined || typeof v === "string"
}

function isOptionalNumber(v: unknown): v is number | null | undefined {
  return v === null || v === undefined || (typeof v === "number" && Number.isFinite(v))
}

function isManualBookingLoose(v: unknown): v is Partial<ManualBooking> & {
  id: string
  startDate: string
  endDate: string
  source: ManualBookingSource
  createdAt: string
} {
  if (!v || typeof v !== "object") return false
  const r = v as Record<string, unknown>
  return (
    typeof r.id === "string" &&
    typeof r.startDate === "string" &&
    ISO_DATE.test(r.startDate) &&
    typeof r.endDate === "string" &&
    ISO_DATE.test(r.endDate) &&
    isValidManualBookingSource(r.source) &&
    isOptionalString(r.guestName) &&
    isOptionalString(r.phone) &&
    isOptionalNumber(r.price) &&
    isOptionalString(r.note) &&
    isOptionalString(r.updatedAt) &&
    typeof r.createdAt === "string"
  )
}

function normalizeManualBooking(r: Record<string, unknown>): ManualBooking {
  return {
    id: r.id as string,
    startDate: r.startDate as string,
    endDate: r.endDate as string,
    source: r.source as ManualBookingSource,
    guestName: typeof r.guestName === "string" ? r.guestName : null,
    phone: typeof r.phone === "string" ? r.phone : null,
    price: typeof r.price === "number" && Number.isFinite(r.price) ? r.price : null,
    note: typeof r.note === "string" ? r.note : null,
    createdAt: r.createdAt as string,
    updatedAt: typeof r.updatedAt === "string" ? r.updatedAt : null,
  }
}

function parseBookingsList(raw: unknown): ManualBooking[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter(isManualBookingLoose)
    .map((r) => normalizeManualBooking(r as Record<string, unknown>))
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
}

async function readFromFile(): Promise<ManualBooking[]> {
  try {
    const raw = await readFile(STORAGE_PATH, "utf8")
    const parsed = JSON.parse(raw) as { bookings?: unknown }
    return parseBookingsList(parsed.bookings)
  } catch {
    return []
  }
}

async function writeToFile(bookings: ManualBooking[]): Promise<void> {
  await mkdir(path.dirname(STORAGE_PATH), { recursive: true })
  await writeFile(
    STORAGE_PATH,
    JSON.stringify(
      { updatedAt: new Date().toISOString(), bookings },
      null,
      2
    ),
    "utf8"
  )
}

export async function readManualBookings(): Promise<ManualBooking[]> {
  const kv = getKvClient()
  if (kv) {
    try {
      const raw = await kv.get(KV_KEY)
      // Upstash JSON ส่งคืนเป็น object/array แล้ว — ไม่ต้อง JSON.parse
      return parseBookingsList(raw)
    } catch (e) {
      console.error("[manual-bookings] KV read failed", e)
      return []
    }
  }
  return readFromFile()
}

export async function writeManualBookings(bookings: ManualBooking[]): Promise<void> {
  const kv = getKvClient()
  if (kv) {
    await kv.set(KV_KEY, bookings)
    return
  }
  await writeToFile(bookings)
}

export type ValidatedBookingFields = {
  startDate: string
  endDate: string
  source: ManualBookingSource
  guestName: string | null
  phone: string | null
  price: number | null
  note: string | null
}

function validateFields(input: unknown): { ok: true; value: ValidatedBookingFields } | { ok: false; error: string } {
  if (!input || typeof input !== "object") return { ok: false, error: "invalid_payload" }
  const r = input as Record<string, unknown>

  if (typeof r.startDate !== "string" || !ISO_DATE.test(r.startDate)) {
    return { ok: false, error: "startDate ต้องอยู่ในรูป YYYY-MM-DD" }
  }
  if (typeof r.endDate !== "string" || !ISO_DATE.test(r.endDate)) {
    return { ok: false, error: "endDate ต้องอยู่ในรูป YYYY-MM-DD" }
  }
  if (!isValidManualBookingSource(r.source)) {
    return { ok: false, error: "source ไม่ถูกต้อง" }
  }
  if (r.startDate >= r.endDate) {
    return { ok: false, error: "endDate ต้องเป็นวันหลัง startDate (checkout > checkin)" }
  }

  const guestName =
    typeof r.guestName === "string" && r.guestName.trim().length > 0
      ? r.guestName.trim().slice(0, GUEST_NAME_MAX)
      : null

  const phone =
    typeof r.phone === "string" && r.phone.trim().length > 0
      ? r.phone.trim().slice(0, PHONE_MAX)
      : null

  let price: number | null = null
  if (r.price !== null && r.price !== undefined && r.price !== "") {
    const raw = typeof r.price === "string" ? Number(r.price) : r.price
    if (typeof raw !== "number" || !Number.isFinite(raw)) {
      return { ok: false, error: "ราคาต้องเป็นตัวเลข" }
    }
    if (raw < 0) {
      return { ok: false, error: "ราคาต้องไม่ติดลบ" }
    }
    if (raw > PRICE_MAX) {
      return { ok: false, error: `ราคาสูงเกินค่าที่อนุญาต (${PRICE_MAX.toLocaleString("th-TH")})` }
    }
    price = Math.round(raw * 100) / 100
  }

  const note =
    typeof r.note === "string" && r.note.trim().length > 0
      ? r.note.trim().slice(0, NOTE_MAX)
      : null

  return {
    ok: true,
    value: { startDate: r.startDate, endDate: r.endDate, source: r.source, guestName, phone, price, note },
  }
}

export function validateCreateInput(input: unknown) {
  return validateFields(input)
}

export function validateUpdateInput(input: unknown) {
  return validateFields(input)
}

export function createManualBookingRecord(input: ValidatedBookingFields): ManualBooking {
  return {
    id: `mb_${crypto.randomBytes(8).toString("hex")}`,
    startDate: input.startDate,
    endDate: input.endDate,
    source: input.source,
    guestName: input.guestName,
    phone: input.phone,
    price: input.price,
    note: input.note,
    createdAt: new Date().toISOString(),
    updatedAt: null,
  }
}

export function applyUpdateToBooking(
  prev: ManualBooking,
  input: ValidatedBookingFields
): ManualBooking {
  return {
    ...prev,
    startDate: input.startDate,
    endDate: input.endDate,
    source: input.source,
    guestName: input.guestName,
    phone: input.phone,
    price: input.price,
    note: input.note,
    updatedAt: new Date().toISOString(),
  }
}

/** แปลงเป็น ICal event row เพื่อรวมเข้ากับฟีดสำหรับปฏิทินสาธารณะ */
export function manualBookingToIcalEvent(b: ManualBooking): ICalMergedEventRow {
  const startISO = `${b.startDate}T00:00:00.000Z`
  const endISO = `${b.endDate}T00:00:00.000Z`
  return {
    uid: `manual:${b.id}`,
    start: startISO,
    end: endISO,
    dateOnly: true,
    summary:
      b.guestName ||
      b.note ||
      `จองผ่าน ${manualBookingSourceLabel(b.source)}`,
  }
}
