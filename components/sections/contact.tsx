"use client"

import type { ReactNode } from "react"
import { ExternalLink, MapPinned, Navigation, Phone } from "lucide-react"

import { IconLineBrand } from "@/components/icons/ota-brand-icons"
import { cn } from "@/lib/utils"

const PHONE_DISPLAY = "098-123-1883"
const PHONE_HREF = "tel:+66981231883"

/** ลิงก์ LINE ใช้ ID ASCII มาตรฐาน — ข้อความแสดงใช้รูปแบบที่เจ้าของให้มาเพื่อให้สะดุดตา */
const LINE_ID_DISPLAY = "@𝗯𝗸𝗹𝘂𝘅𝘂𝗿𝘆𝟵𝟵𝟵"
const LINE_HREF = "https://line.me/R/ti/p/@bkluxury999"

const MAPS_DIRECTIONS_URL =
  (typeof process.env.NEXT_PUBLIC_GOOGLE_MAPS_LINK_URL === "string" &&
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_LINK_URL.trim()) ||
  "https://maps.app.goo.gl/d9UaGyPtiFFKt2GQ8"

const MAP_PLACE_HINT =
  "Bk luxury pool villa 26/378 Soi Khao ถนน แยกเขามะกอก เมืองพัทยา อำเภอบางละมุง ชลบุรี 20150"

/** ถ้ามี Embed URL จาก Google Maps (เมนู แชร์ › แผนที่ › แทรกแผนที่) ให้ใส่ใน NEXT_PUBLIC_GOOGLE_MAPS_EMBED_SRC — ถ้าไม่ใส่ จะใช้คำค้นหาที่อยู่ + output=embed */
function resolveMapEmbedSrc(): string {
  const fromEnv =
    typeof process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_SRC === "string"
      ? process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_SRC.trim()
      : ""
  if (fromEnv) return fromEnv
  return `https://www.google.com/maps?q=${encodeURIComponent(MAP_PLACE_HINT)}&hl=th&z=16&output=embed`
}

function ContactAction({
  href,
  className,
  children,
}: {
  href: string
  className?: string
  children: ReactNode
}) {
  return (
    <a
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
      className={cn(
        "group flex min-h-[52px] items-center gap-4 rounded-2xl border border-primary/20 bg-background/80 px-4 py-3 text-left shadow-sm ring-2 ring-transparent transition-all hover:border-primary/40 hover:bg-card hover:shadow-md hover:ring-primary/15",
        className
      )}
    >
      {children}
    </a>
  )
}

export function ContactSection() {
  const mapSrc = resolveMapEmbedSrc()

  return (
    <section
      id="contact"
      className="relative overflow-hidden border-y border-primary/15 bg-gradient-to-b from-background via-amber-50/45 to-background py-20 md:py-32"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -left-28 top-1/4 h-80 w-80 rounded-full bg-primary/18 blur-[100px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-amber-300/35 blur-[90px]"
      />

      <div className="container relative mx-auto px-4">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-card px-5 py-2 text-sm font-semibold text-primary shadow-sm">
            <MapPinned className="size-4" aria-hidden />
            ที่ตั้งและติดต่อ · Visit us
          </span>
          <h2 className="mb-4 text-balance text-3xl font-extrabold tracking-tight text-foreground md:text-5xl">
            มาเที่ยวพัทยา
            <span className="mt-2 block text-2xl font-bold text-primary md:text-4xl md:tracking-tight">
              ดูที่พักบนแผนที่และทักเราได้ทันที
            </span>
          </h2>
          <p className="mx-auto max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            ซูมและลากแผนที่ด้านล่างได้ตามปกติ บนมือถือกดโทรหรือเปิด LINE ได้จากการ์ดด้านข้าง —
            หรือกดนำทางเพื่อเปิด Google Maps ไปยังพิกัดที่พักโดยตรง
          </p>
        </div>

        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_min(100%,400px)] lg:items-stretch lg:gap-10">
          <div className="relative min-h-[min(70vw,420px)] overflow-hidden rounded-[1.75rem] border-2 border-primary/25 bg-muted shadow-2xl shadow-primary/10 ring-1 ring-black/[0.04] lg:min-h-[520px]">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-10 rounded-[1.75rem] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]"
            />
            <iframe
              title="แผนที่ BK Luxury Pool Villa — Google Maps"
              src={mapSrc}
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>

          <div className="flex flex-col justify-center gap-6">
            <div className="rounded-[1.75rem] border-2 border-dashed border-primary/35 bg-card/95 p-6 shadow-lg shadow-black/[0.04] backdrop-blur-sm md:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                ติดต่อทีมที่พัก
              </p>
              <h3 className="mt-2 text-balance text-xl font-bold leading-tight text-foreground md:text-2xl">
                โทรหรือทัก LINE ได้ตลอด — จะคุยเรื่องวันว่างหรือเส้นทางก็ได้
              </h3>

              <div className="mt-8 space-y-3">
                <ContactAction href={PHONE_HREF}>
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Phone className="size-5" strokeWidth={2.25} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      โทรศัพท์
                    </span>
                    <span className="text-lg font-bold tabular-nums text-foreground">
                      {PHONE_DISPLAY}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      แตะเพื่อโทรออกทันทีบนมือถือ
                    </span>
                  </span>
                </ContactAction>

                <ContactAction href={LINE_HREF}>
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#06C755]/12 text-[#06C755] ring-1 ring-[#06C755]/25 transition-colors group-hover:bg-[#06C755] group-hover:text-white group-hover:ring-[#06C755]">
                    <IconLineBrand className="size-7" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Line ID
                    </span>
                    <span className="text-lg font-bold tracking-tight text-foreground">
                      {LINE_ID_DISPLAY}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      เปิดแอป LINE เพื่อแชทกับเรา
                    </span>
                  </span>
                </ContactAction>
              </div>

              <a
                href={MAPS_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3.5 text-sm font-bold text-primary-foreground shadow-md shadow-primary/25 transition-transform hover:scale-[1.01] hover:bg-primary/95"
              >
                <Navigation className="size-4 shrink-0" aria-hidden />
                นำทางใน Google Maps
                <ExternalLink className="size-3.5 opacity-80" aria-hidden />
              </a>

              <p className="mt-5 text-center text-xs leading-relaxed text-muted-foreground">
                ลิงก์นำทางเดียวกับ{" "}
                <a
                  href={MAPS_DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-primary underline-offset-2 hover:underline"
                >
                  แชร์ที่ตั้งของที่พัก
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
