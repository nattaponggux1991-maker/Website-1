"use client"

import { ArrowRight, Flame, ShieldCheck, Sparkles } from "lucide-react"

import type { OtaBrandIconKey } from "@/components/icons/ota-brand-icons"
import { OTA_BRAND_ICONS } from "@/components/icons/ota-brand-icons"
import { ContactAirbnbCalendar } from "@/components/sections/contact-airbnb-calendar"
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
  blurb: string
  brandKey: OtaBrandIconKey
  href: string
}

function ChannelTile({
  nameTh,
  nameEn,
  blurb,
  brandKey,
  href,
}: ChannelTileProps) {
  const live = href.length > 0
  const BrandIcon = OTA_BRAND_ICONS[brandKey]
  const content = (
    <>
      <div
        className="relative z-[1] flex size-11 shrink-0 items-center justify-center rounded-xl bg-white p-2 shadow-inner shadow-black/[0.06] ring-2 ring-black/[0.08]"
        aria-hidden
      >
        <BrandIcon
          className={cn(
            "block shrink-0",
            /** w-auto + max-h บน SVG ทำให้บางมือถือ (Safari) ความกว้างเป็น 0 — ระบุ h/w ชัดเจน */
            brandKey === "agoda"
              ? "h-[1.75rem] w-[4rem] max-w-[min(100%,4.75rem)]"
              : "h-[1.75rem] min-h-[1.75rem] w-[1.75rem] min-w-[1.75rem]"
          )}
        />
      </div>
      <div className="relative z-[1] min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {nameEn}
        </p>
        <p className="truncate text-lg font-bold text-foreground">{nameTh}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-[0.8125rem]">
          {live ? blurb : "เปิดให้เมื่อมีลิงก์จากเจ้าของประกาศ"}
        </p>
      </div>
      {live ? (
        <span className="relative z-[1] flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary ring-2 ring-primary/25 transition-colors group-hover:bg-primary group-hover:text-primary-foreground group-hover:ring-primary/40">
          <ArrowRight className="size-4" strokeWidth={2.25} aria-hidden />
        </span>
      ) : (
        <span className="relative z-[1] shrink-0 rounded-full border border-dashed border-border px-3 py-1 text-[11px] font-medium text-muted-foreground">
          รอลิงก์
        </span>
      )}
    </>
  )

  const cardClass =
    "group relative isolate flex w-full items-stretch gap-4 overflow-hidden rounded-2xl border border-primary/25 bg-card p-4 text-left shadow-md shadow-black/[0.04] transition-all duration-300 before:pointer-events-none before:absolute before:inset-0 before:z-0 before:bg-gradient-to-br before:from-primary/10 before:to-transparent before:opacity-0 before:transition-opacity hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10 hover:before:opacity-100"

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

function BlinkingWaitingDots({
  sizeClassName = "size-2 sm:size-2.5",
}: {
  sizeClassName?: string
}) {
  return (
    <span className="inline-flex items-center gap-0.5 border-0 px-px py-px align-middle" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={cn(
            "shrink-0 rounded-full bg-primary/90 shadow-sm shadow-primary/20 motion-safe:[animation-duration:0.88s] motion-reduce:animate-none motion-reduce:opacity-70 motion-safe:animate-pulse",
            sizeClassName
          )}
          style={{ animationDelay: `${i * 140}ms` }}
        />
      ))}
    </span>
  )
}

const CHANNEL_ROWS: Omit<ChannelTileProps, "href">[] = [
  {
    nameTh: "Line Official Account",
    nameEn: "Line OA",
    blurb: "คุยฟรี ขอโปร & ประวัติวันที่ — เราตอบเร็ว",
    brandKey: "line",
  },
  {
    nameTh: "Facebook",
    nameEn: "Facebook Page",
    blurb: "อัปเดตรูปกิจกรรม ทักแชทง่ายจากเพจ",
    brandKey: "facebook",
  },
  {
    nameTh: "Airbnb",
    nameEn: "Airbnb Listing",
    blurb: "รีวิวแขก พร้อมความว่างจาก iCal เดียวกับปฏิทินข้างๆ",
    brandKey: "airbnb",
  },
  {
    nameTh: "Agoda",
    nameEn: "Agoda.com",
    blurb: "จองเข้ากับประกันราคาโปรฯ ช่วงของเว็บ",
    brandKey: "agoda",
  },
  {
    nameTh: "Booking.com",
    nameEn: "Booking.com",
    blurb: "สะสม Genius / ประกันเฉพาะเว็บ — ครอบครัวเลือกบ่อย",
    brandKey: "bookingdotcom",
  },
  {
    nameTh: "Trip.com",
    nameEn: "Trip.com",
    blurb: "แปลภาษา & ผ่อนผันวันที่ — เหมาะท่องเมือง",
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
          <p className="mx-auto mb-8 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            เราติดตั้งลิงก์พร้อมจองจาก
            Line OA, Facebook และ OTA เจ้าใหญ่ เพื่อให้คุณจองเข้าวันที่ต้องการเข้าพักได้เลยแบบง่ายๆ
          </p>
          <div className="mx-auto grid w-full max-w-3xl grid-cols-1 gap-3 text-left sm:gap-3 md:grid-cols-2 md:gap-3.5">
            <aside className="flex h-full min-h-0 gap-3 rounded-xl border border-primary/22 bg-gradient-to-br from-primary/10 to-primary/[0.03] px-3.5 py-3 shadow-sm backdrop-blur-sm sm:px-4 sm:py-3.5">
              <div
                aria-hidden
                className="mt-px flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/20 text-primary"
              >
                <Flame className="size-4" aria-hidden strokeWidth={2} />
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="text-sm font-semibold leading-snug text-foreground md:text-[0.9375rem] md:leading-snug">
                  <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>มีลูกค้ากำลังเลือกวันอยู่</span>
                    <BlinkingWaitingDots />
                  </span>
                </p>
                <p className="text-xs font-medium leading-relaxed text-muted-foreground md:text-[0.8125rem]">
                  แนะนำให้จองก่อนเต็ม
                </p>
              </div>
            </aside>

            <aside className="flex h-full min-h-0 gap-3 rounded-xl border border-border bg-card px-3.5 py-3 shadow-sm sm:px-4 sm:py-3.5">
              <div
                aria-hidden
                className="mt-px flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary"
              >
                <ShieldCheck className="size-4" aria-hidden strokeWidth={2} />
              </div>
              <p className="text-sm font-semibold leading-snug text-foreground md:text-[0.9375rem] md:leading-snug">
                เชื่อมจากปฏิทินจองจริง — ควรเลือกวันที่และยืนยันรายละเอียดบนช่องทางที่จอง
              </p>
            </aside>
          </div>
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-12 xl:gap-16">
          <div className="min-w-0">
            <ContactAirbnbCalendar variant="light" />
          </div>

          <div className="min-w-0 space-y-5">
            <div className="rounded-3xl border-2 border-dashed border-primary/35 bg-card/95 p-6 shadow-lg shadow-black/[0.04] backdrop-blur-sm md:p-8">
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-primary md:text-[0.9375rem] md:tracking-[0.1em]">
                เลือกช่องทางของคุณ
              </p>
              <h3 className="mt-2 text-balance font-bold leading-tight text-foreground md:text-2xl">
                อยากจองผ่านช่องไหน เลื่อนลิสต์แล้วกดเข้าระบบทันที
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
