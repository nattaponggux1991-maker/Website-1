"use client"

import { ArrowRight, Sparkles } from "lucide-react"

import type { OtaBrandIconKey } from "@/components/icons/ota-brand-icons"
import { OTA_BRAND_ICONS } from "@/components/icons/ota-brand-icons"
import { AvailabilityCalendar } from "@/components/sections/availability-calendar"
import { cn } from "@/lib/utils"

function envTrim(v: string | undefined): string {
  return typeof v === "string" ? v.trim() : ""
}

const bookingUrls = {
  lineOa: envTrim(process.env.NEXT_PUBLIC_BOOKING_LINE_URL),
  facebook: envTrim(process.env.NEXT_PUBLIC_BOOKING_FACEBOOK_URL),
  airbnb: envTrim(process.env.NEXT_PUBLIC_AIRBNB_LISTING_URL),
  agoda: envTrim(process.env.NEXT_PUBLIC_BOOKING_AGODA_URL),
  bookingCom: envTrim(process.env.NEXT_PUBLIC_BOOKING_BOOKING_COM_URL),
  tripCom: envTrim(process.env.NEXT_PUBLIC_BOOKING_TRIP_COM_URL),
} as const

type ChannelTileProps = {
  nameTh: string
  nameEn: string
  brandKey: OtaBrandIconKey
  href: string
}

function ChannelTile({
  nameTh,
  nameEn,
  brandKey,
  href,
}: ChannelTileProps) {
  const live = href.length > 0
  const BrandIcon = OTA_BRAND_ICONS[brandKey]
  const content = (
    <>
      <div
        className="relative z-[1] flex size-14 shrink-0 items-center justify-center rounded-xl bg-white p-2.5 shadow-inner shadow-black/[0.06] ring-2 ring-black/[0.08] sm:size-16 sm:p-3"
        aria-hidden
      >
        <BrandIcon
          className={cn(
            "block shrink-0",
            /** w-auto + max-h บน SVG ทำให้บางมือถือ (Safari) ความกว้างเป็น 0 — ระบุ h/w ชัดเจน */
            brandKey === "agoda"
              ? "h-9 w-[4.25rem] max-w-[min(100%,5.5rem)] sm:h-10 sm:w-[4.75rem]"
              : "h-9 min-h-9 w-9 min-w-9 sm:h-10 sm:w-10 sm:min-h-10 sm:min-w-10"
          )}
        />
      </div>
      <div className="relative z-[1] min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground sm:text-sm sm:tracking-[0.1em]">
          {nameEn}
        </p>
        <p className="truncate text-xl font-bold text-foreground sm:text-2xl">{nameTh}</p>
        {!live ? (
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            เปิดให้เมื่อมีลิงก์จากเจ้าของประกาศ
          </p>
        ) : null}
      </div>
      {live ? (
        <span className="relative z-[1] flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary ring-2 ring-primary/25 transition-colors group-hover:bg-primary group-hover:text-primary-foreground group-hover:ring-primary/40 sm:size-11">
          <ArrowRight className="size-5 sm:size-[1.35rem]" strokeWidth={2.25} aria-hidden />
        </span>
      ) : (
        <span className="relative z-[1] shrink-0 rounded-full border border-dashed border-border px-3 py-1 text-[11px] font-medium text-muted-foreground">
          รอลิงก์
        </span>
      )}
    </>
  )

  const cardClass =
    "group relative isolate flex w-full items-stretch gap-4 overflow-hidden rounded-2xl border border-primary/25 bg-card p-4 text-left shadow-md shadow-black/[0.04] transition-all duration-300 before:pointer-events-none before:absolute before:inset-0 before:z-0 before:bg-gradient-to-br before:from-primary/10 before:to-transparent before:opacity-0 before:transition-opacity hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10 hover:before:opacity-100 sm:gap-5 sm:p-5"

  if (live) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(cardClass, "no-underline")}
      >
        {content}
      </a>
    )
  }

  return (
    <div className={cn(cardClass, "cursor-default opacity-[0.88] saturate-[0.85]")}>
      {content}
    </div>
  )
}

const CHANNEL_ROWS: Omit<ChannelTileProps, "href">[] = [
  {
    nameTh: "Line Official Account",
    nameEn: "Line OA",
    brandKey: "line",
  },
  {
    nameTh: "Facebook",
    nameEn: "Facebook Page",
    brandKey: "facebook",
  },
  {
    nameTh: "Airbnb",
    nameEn: "Airbnb Listing",
    brandKey: "airbnb",
  },
  {
    nameTh: "Agoda",
    nameEn: "Agoda.com",
    brandKey: "agoda",
  },
  {
    nameTh: "Booking.com",
    nameEn: "Booking.com",
    brandKey: "bookingdotcom",
  },
  {
    nameTh: "Trip.com",
    nameEn: "Trip.com",
    brandKey: "tripdotcom",
  },
]

export function BookingHubSection() {
  const hrefByIndex = [
    bookingUrls.lineOa,
    bookingUrls.facebook,
    bookingUrls.airbnb,
    bookingUrls.agoda,
    bookingUrls.bookingCom,
    bookingUrls.tripCom,
  ] as const

  return (
    <section
      id="booking"
      className="relative overflow-hidden border-y border-primary/15 bg-gradient-to-b from-background via-amber-50/45 to-background py-20 md:py-32"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 top-1/4 h-72 w-72 rounded-full bg-primary/22 blur-[100px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 bottom-24 h-64 w-64 rounded-full bg-amber-200/50 blur-[90px]"
      />

      <div className="container relative mx-auto px-4">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <span className="mb-4 inline-flex items-center justify-center gap-2 rounded-full border border-primary/30 bg-card px-5 py-2 text-sm font-semibold text-primary shadow-sm">
            <Sparkles className="size-4" aria-hidden />
            จองที่พัก · Book your stay
          </span>
          <h2 className="mb-4 text-balance border-0 text-3xl font-extrabold tracking-tight text-foreground outline-none md:text-5xl">
            พร้อมล็อกวันแล้ว?
            <span className="mt-2 block text-2xl font-bold text-primary md:text-4xl md:tracking-tight">
              เช็กปฏิทินและเลือกช่องทางที่จองได้ทันที
            </span>
          </h2>
          <p className="mx-auto max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            เราติดตั้งลิงก์พร้อมจองจาก Line OA, Facebook และ OTA
            เพื่อให้คุณจองเลือกจองวันที่ต้องการเข้าพักได้เลยแบบง่ายๆ
          </p>
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-12 xl:gap-16">
          <div className="min-w-0">
            <AvailabilityCalendar variant="light" />
          </div>

          <div className="min-w-0 space-y-5">
            <div className="rounded-3xl border-2 border-dashed border-primary/35 bg-card/95 p-6 shadow-lg shadow-black/[0.04] backdrop-blur-sm md:p-8">
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-primary md:text-[0.9375rem] md:tracking-[0.1em]">
                เลือกช่องทางของคุณ
              </p>
              <h3 className="mt-2 text-balance font-bold leading-tight text-foreground md:text-2xl">
                เลือกจองผ่านช่องทางไหน เลื่อนลิสต์แล้วกดเข้าระบบทันที
              </h3>

              <ul className="mt-8 grid gap-3 sm:grid-cols-1 sm:gap-3">
                {CHANNEL_ROWS.map((ch, i) => (
                  <li key={ch.nameEn}>
                    <ChannelTile {...ch} href={hrefByIndex[i] ?? ""} />
                  </li>
                ))}
              </ul>

              <p className="mt-8 text-center text-xs leading-relaxed text-muted-foreground">
                โปรฯ และเงื่อนไขระหว่าง{" "}
                <strong className="font-medium text-foreground">Line · Facebook · OTA </strong>
                อาจไม่เหมือนกัน — เสนอความว่างจากปฏิทินเป็นคู่มือก่อนจำกัดวันที่ แล้วยืนยันรายละเอียดครั้งสุดท้ายในแพลตฟอร์มที่จองครับ
              </p>
            </div>

            <p className="text-center text-sm text-muted-foreground">
              เจอปัญหาเลือกวันไม่ตรง? ทัก LINE เราส่งสกรีนช็อตวันที่ — เราช่วยเช็กให้
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
