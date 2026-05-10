export const MANUAL_BOOKING_SOURCES = [
  "direct",
  "booking.com",
  "agoda",
  "trip.com",
  "facebook",
  "line",
  "other",
] as const

export type ManualBookingSource = (typeof MANUAL_BOOKING_SOURCES)[number]

export type ManualBooking = {
  id: string
  startDate: string
  endDate: string
  source: ManualBookingSource
  guestName: string | null
  phone: string | null
  price: number | null
  note: string | null
  createdAt: string
  updatedAt: string | null
}

export function formatPriceTHB(price: number | null | undefined): string | null {
  if (price === null || price === undefined || Number.isNaN(price)) return null
  if (!Number.isFinite(price)) return null
  return `${Math.round(price).toLocaleString("th-TH")} บาท`
}

export function isValidManualBookingSource(v: unknown): v is ManualBookingSource {
  return typeof v === "string" && (MANUAL_BOOKING_SOURCES as readonly string[]).includes(v)
}

export function manualBookingSourceLabel(source: ManualBookingSource): string {
  switch (source) {
    case "direct":
      return "จองตรง"
    case "booking.com":
      return "Booking.com"
    case "agoda":
      return "Agoda"
    case "trip.com":
      return "Trip.com"
    case "facebook":
      return "Facebook"
    case "line":
      return "LINE"
    case "other":
      return "อื่น ๆ"
    default:
      return source
  }
}
