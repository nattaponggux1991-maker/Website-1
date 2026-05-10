"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import {
  addMonths,
  eachDayOfInterval,
  endOfDay,
  endOfMonth,
  endOfWeek,
  format,
  isAfter,
  isBefore,
  isSameMonth,
  isToday,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns"
import { th } from "date-fns/locale"
import {
  AlertCircle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react"

import type { ICalMergedEventRow } from "@/lib/airbnb-ical-merge"
import { mergeIcalSnapshots, pruneIcalMergedEvents } from "@/lib/airbnb-ical-merge"
import { isManualCalendarBlockedDay } from "@/lib/manual-calendar-block-dates"
import { cn } from "@/lib/utils"

type ApiPayload = {
  configured: boolean
  updatedAt?: string
  events: ICalMergedEventRow[]
  error?: string
}

/** Airbnb iCal มักตัดเหตุการณ์ในอดีตออกจากฟีด — เก็บ snapshot ในเครื่อง + API รวม snapshot บนเซิร์ฟเวอร์ (เมื่อเขียนไฟล์ได้) */
const ICALL_SNAPSHOT_KEY = "bk-contact-airbnb-ical-events-v1"

/** manual booking ที่แอดมินเพิ่มเอง — ใช้ uid prefix `manual:` แยกจาก Airbnb */
function isManualEvent(ev: { uid?: unknown }): boolean {
  return typeof ev.uid === "string" && ev.uid.startsWith("manual:")
}

/**
 * โหลดเฉพาะเหตุการณ์จาก Airbnb (กรอง manual เก่าที่อาจหลงเหลือใน localStorage จาก
 * เวอร์ชันก่อนหน้า) — manual booking ต้องเป็น authoritative จาก server เสมอ
 * ไม่งั้นพอแอดมินลบจะยังโชว์เป็นจองอยู่
 */
function loadIcalSnapshot(): ICalMergedEventRow[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(ICALL_SNAPSHOT_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (e): e is ICalMergedEventRow =>
        e !== null &&
        typeof e === "object" &&
        typeof (e as ICalMergedEventRow).uid === "string" &&
        typeof (e as ICalMergedEventRow).start === "string" &&
        typeof (e as ICalMergedEventRow).end === "string" &&
        typeof (e as ICalMergedEventRow).dateOnly === "boolean" &&
        !isManualEvent(e as ICalMergedEventRow)
    )
  } catch {
    return []
  }
}

function saveIcalSnapshot(events: ICalMergedEventRow[]) {
  try {
    /* อย่าเก็บ manual events — ปล่อยให้ server เป็น source of truth ของ manual */
    const onlyAirbnb = events.filter((e) => !isManualEvent(e))
    window.localStorage.setItem(ICALL_SNAPSHOT_KEY, JSON.stringify(onlyAirbnb))
  } catch {
    /* quota / privacy mode */
  }
}

const WEEK_START = 0

const WEEK_LABELS_SHORT = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."]

/** ว่างวันนั้นมีคืนที่ถูกจองจาก iCal (all-day = [เริ่ม, สิ้นสุดแบบ exclusive)) */
function isDayBooked(day: Date, ev: ICalMergedEventRow): boolean {
  const dayStart = startOfDay(day).getTime()
  const dayEnd = endOfDay(day).getTime()
  const evFrom = parseISO(ev.start).getTime()
  const evTo = parseISO(ev.end).getTime()
  if (Number.isNaN(evFrom) || Number.isNaN(evTo)) return false

  if (ev.dateOnly) {
    const s = startOfDay(parseISO(ev.start)).getTime()
    const endExclusive = startOfDay(parseISO(ev.end)).getTime()
    return dayStart >= s && dayStart < endExclusive
  }

  return evFrom <= dayEnd && evTo >= dayStart
}

function anyBookingOnDay(day: Date, events: ICalMergedEventRow[]): boolean {
  return events.some((ev) => isDayBooked(day, ev))
}

export type ContactAirbnbCalendarProps = {
  variant?: "contact" | "light"
}

export function ContactAirbnbCalendar({
  variant = "contact",
}: ContactAirbnbCalendarProps) {
  const light = variant === "light"

  const [data, setData] = useState<ApiPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [tick, setTick] = useState(0)
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(new Date()))

  const fetchCal = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/booking/airbnb-ical?t=${tick}`, {
        cache: "no-store",
      })
      const json = (await res.json()) as ApiPayload

      if (json.configured === false) {
        setData(json)
        return
      }

      const incoming = json.events ?? []
      const incomingAirbnb = incoming.filter((e) => !isManualEvent(e))
      const incomingManual = incoming.filter((e) => isManualEvent(e))

      /*
       * ฟีด iCal ของ Airbnb มักไม่มีวันที่จองที่ผ่านแล้ว — เก็บ Airbnb snapshot ไว้ใน localStorage
       * แต่ manual events ใช้ live จาก server เสมอ ไม่งั้นพอแอดมินลบจะยังโชว์ค้าง
       */
      if (!json.error && res.ok) {
        const mergedAirbnb = mergeIcalSnapshots(loadIcalSnapshot(), incomingAirbnb)
        saveIcalSnapshot(mergedAirbnb)
        setData({ ...json, events: [...mergedAirbnb, ...incomingManual] })
      } else {
        const snap = pruneIcalMergedEvents(loadIcalSnapshot())
        const fallback = snap.length ? snap : incomingAirbnb
        setData({
          ...json,
          events: [...fallback, ...incomingManual],
        })
      }
    } catch {
      const snap = pruneIcalMergedEvents(loadIcalSnapshot())
      setData({
        configured: true,
        events: snap,
        error: snap.length ? undefined : "network",
      })
    } finally {
      setLoading(false)
    }
  }, [tick])

  useEffect(() => {
    fetchCal()
  }, [fetchCal])

  useEffect(() => {
    const floor = startOfMonth(new Date())
    setViewMonth((m) => (isBefore(m, floor) ? floor : m))
  }, [])

  const events = data?.events ?? []
  const currentMonthStart = startOfMonth(new Date())
  const canGoToPrevMonth = isAfter(viewMonth, currentMonthStart)

  const monthStart = startOfMonth(viewMonth)
  const monthEnd = endOfMonth(viewMonth)
  const gridStart = startOfWeek(monthStart, { weekStartsOn: WEEK_START })
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: WEEK_START })

  const gridDays = useMemo(
    () => eachDayOfInterval({ start: gridStart, end: gridEnd }),
    [gridStart, gridEnd]
  )

  const refreshedAt =
    data?.updatedAt &&
    format(parseISO(data.updatedAt), "d MMM yyyy HH:mm", { locale: th })

  const monthTitle = format(viewMonth, "LLLL", { locale: th })
  const gregYear = format(viewMonth, "yyyy")
  const beYear = Number(gregYear) + 543

  const goPrevMonth = () => {
    setViewMonth((m) => {
      const floor = startOfMonth(new Date())
      const prev = subMonths(m, 1)
      return isBefore(prev, floor) ? m : prev
    })
  }
  const goNextMonth = () => setViewMonth((m) => addMonths(m, 1))

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl p-[1px] md:rounded-[1.75rem]",
        light
          ? "border-2 border-primary/45 bg-gradient-to-br from-white via-primary/20 to-amber-100/70 shadow-xl shadow-amber-900/[0.07] backdrop-blur-sm"
          : "border border-primary/25 bg-gradient-to-br from-card/10 via-card/5 to-transparent shadow-[0_0_0_1px_rgba(0,0,0,0.15)] backdrop-blur-sm"
      )}
    >
      <div
        className={cn(
          "p-6 md:p-8",
          light
            ? "rounded-[calc(1.5rem-2px)] bg-white/[0.93] md:rounded-[calc(1.75rem-2px)]"
            : "rounded-[calc(1.5rem-1px)] bg-card/10 md:rounded-[calc(1.75rem-1px)]"
        )}
      >
        <div
          className={cn(
            "mb-6 flex flex-wrap items-start justify-between gap-4 border-b pb-6",
            light ? "border-primary/15" : "border-card/15"
          )}
        >
          <div className="flex items-start gap-4">
            <div
              className={cn(
                "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ring-2",
                light
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/30 ring-primary/35"
                  : "bg-primary/25 text-primary ring-primary/30"
              )}
            >
              <Calendar className="h-7 w-7" strokeWidth={2} />
            </div>
            <div className="min-w-0 space-y-1.5">
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-primary md:text-[0.9375rem] md:tracking-[0.1em]">
                ข้อมูลล่าสุดจากปฏิทินของเรา
              </p>
              <h3
                className={cn(
                  "border-0 text-2xl font-bold leading-tight no-underline outline-none md:text-[1.65rem]",
                  light ? "text-foreground" : "text-card"
                )}
              >
                เช็กวันที่ว่าง วางแพลนทริปได้เลย
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => setTick((n) => n + 1)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
                light
                  ? "border border-border bg-muted/65 text-foreground hover:border-primary/45 hover:bg-primary/14"
                  : "border border-card/25 bg-card/10 text-card hover:border-primary/40 hover:bg-card/20"
              )}
            >
              <RefreshCw
                className={cn("h-4 w-4", loading && "animate-spin")}
                aria-hidden
              />
              รีเฟรช
            </button>
          </div>
        </div>

        {loading && !data ? (
          <div className="space-y-3 py-10 text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <p
              className={cn(
                "text-sm",
                light ? "text-muted-foreground" : "text-card/55"
              )}
            >
              กำลังซิงก์ปฏิทิน…
            </p>
          </div>
        ) : data?.configured === false ? (
          <div
            className={cn(
              "flex flex-col items-center rounded-2xl border border-dashed border-primary/35 px-5 py-10 text-center",
              light ? "bg-amber-50/85" : "bg-black/25"
            )}
          >
            <AlertCircle className="mb-4 h-10 w-10 text-primary" aria-hidden />
            <p
              className={cn(
                "mb-2 max-w-lg text-base font-medium",
                light ? "text-foreground" : "text-card"
              )}
            >
              เรากำลังเตรียมให้เห็นความว่างบนหน้านี้
            </p>
            <p
              className={cn(
                "max-w-xl text-sm leading-relaxed",
                light ? "text-muted-foreground" : "text-card/60"
              )}
            >
              ภายหลังเชื่อมต่อปฏิทิน Airbnb เสร็จ ความว่างและวันที่จองจะแสดงที่นี่ — ในระหว่างนี้กดเลือกช่องจองด้านข้างได้
            </p>
          </div>
        ) : data?.error ? (
          <div
            className={cn(
              "flex flex-col items-center rounded-2xl border px-5 py-8 text-center",
              light ? "border-destructive/25 bg-red-50/80" : "border-card/25 bg-black/35"
            )}
          >
            <AlertCircle
              className={cn(
                "mb-3 h-9 w-9 text-accent",
                light && "text-destructive"
              )}
              aria-hidden
            />
            <p
              className={cn(
                "text-sm font-medium",
                light ? "text-foreground" : "text-card"
              )}
            >
              ระบบเชื่อมปฏิทินชั่วคราวมีปัญหา
            </p>
            <p
              className={cn(
                "mt-2 text-xs",
                light ? "text-muted-foreground" : "text-card/55"
              )}
            >
              ลองแตะ<strong
                className={cn(light ? "text-foreground" : "font-medium text-card/65")}
              >
                {" "}
                รีเฟรช
              </strong>
              {" "}
              อีกครั้ง — เลื่อนเดือนได้ด้านล่าง และยังเข้าจองจากช่องทางได้ตามปกติ
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={goPrevMonth}
                disabled={!canGoToPrevMonth}
                aria-label={
                  canGoToPrevMonth
                    ? "เดือนก่อนหน้า"
                    : "ไม่เลื่อนดูย้อนหลังจากเดือนปัจจุบัน"
                }
                title={
                  canGoToPrevMonth
                    ? undefined
                    : "ดูได้ตั้งแต่เดือนปัจจุบันเป็นต้นไปเท่านั้น"
                }
                className={cn(
                  "inline-flex size-11 items-center justify-center rounded-xl border transition-colors",
                  light &&
                    canGoToPrevMonth &&
                    "border-border bg-white text-foreground hover:border-primary/50 hover:bg-primary/12 active:scale-[0.98]",
                  light &&
                    !canGoToPrevMonth &&
                    "cursor-not-allowed border-border bg-muted/50 text-muted-foreground opacity-[0.35]",
                  !light &&
                    canGoToPrevMonth &&
                    "border-card/25 bg-card/10 text-card hover:border-primary/40 hover:bg-card/25 active:scale-[0.98]",
                  !light &&
                    !canGoToPrevMonth &&
                    "cursor-not-allowed border-card/25 bg-card/10 text-card opacity-[0.35] hover:border-card/25 hover:bg-card/10"
                )}
              >
                <ChevronLeft className="h-6 w-6" strokeWidth={2} />
              </button>
              <div className="text-center leading-tight">
                <p
                  className={cn(
                    "text-lg font-semibold md:text-xl",
                    light ? "text-foreground" : "text-card"
                  )}
                >
                  {monthTitle}
                </p>
                <p
                  className={cn(
                    "text-sm",
                    light ? "text-muted-foreground" : "text-card/55"
                  )}
                >
                  พ.ศ. {beYear} · {gregYear}
                </p>
              </div>
              <button
                type="button"
                onClick={goNextMonth}
                className={cn(
                  "inline-flex size-11 items-center justify-center rounded-xl border transition-colors",
                  light
                    ? "border-border bg-white text-foreground hover:border-primary/50 hover:bg-primary/12"
                    : "border-card/25 bg-card/10 text-card hover:border-primary/40 hover:bg-card/25"
                )}
                aria-label="เดือนถัดไป"
              >
                <ChevronRight className="h-6 w-6" strokeWidth={2} />
              </button>
            </div>

            <div
              role="grid"
              aria-label={`ปฏิทิน ${monthTitle} พ.ศ. ${beYear}`}
              className={cn(
                "overflow-hidden rounded-2xl border px-2 py-3 sm:p-4",
                light ? "border-primary/20 bg-amber-50/92" : "border-card/20 bg-black/25"
              )}
            >
              <div className="grid grid-cols-7 gap-px sm:gap-1">
                {WEEK_LABELS_SHORT.map((w) => (
                  <div
                    key={w}
                    className={cn(
                      "flex h-9 items-center justify-center text-[11px] font-semibold uppercase tracking-wide sm:text-xs",
                      light ? "text-muted-foreground" : "text-card/55"
                    )}
                  >
                    {w}
                  </div>
                ))}
                {gridDays.map((day) => {
                  const inMonth = isSameMonth(day, monthStart)
                  const manualBlock = inMonth && isManualCalendarBlockedDay(day)
                  const booked =
                    inMonth &&
                    (anyBookingOnDay(day, events) || manualBlock)
                  const dayNum = format(day, "d")
                  const longLabel = format(day, "EEEE d LLLL yyyy", { locale: th })

                  return (
                    <div
                      key={day.toISOString()}
                      role="gridcell"
                      tabIndex={-1}
                      aria-label={`${longLabel} — ${booked ? "มีการเข้าพักหรือปิดตารางแล้ว" : "ว่างในปฏิทิน"}`}
                      className={cn(
                        "flex min-h-10 items-center justify-center rounded-lg px-0.5 py-1 text-sm font-semibold tabular-nums sm:min-h-12 sm:text-base",
                        !inMonth && "opacity-40",
                        inMonth &&
                          booked &&
                          "bg-amber-300 text-neutral-900 shadow-inner shadow-amber-900/10 ring-1 ring-amber-500/60",
                        inMonth &&
                          !booked &&
                          "bg-white text-neutral-900 ring-1 ring-black/10 hover:bg-neutral-50 hover:ring-black/15",
                        inMonth && isToday(day) && "ring-2 ring-primary ring-offset-2 ring-offset-white"
                      )}
                    >
                      {dayNum}
                    </div>
                  )
                })}
              </div>
            </div>

            <div
              className={cn(
                "flex flex-wrap items-center justify-center gap-6 rounded-xl px-4 py-3 text-xs sm:text-sm",
                light ? "bg-primary/10 text-muted-foreground" : "bg-card/10 text-card/65"
              )}
            >
              <span className="inline-flex items-center gap-2">
                <span
                  className="inline-block size-3.5 rounded-md bg-white ring-1 ring-black/15"
                  aria-hidden
                />
                ว่าง · เลือกวันเข้าพักได้
              </span>
              <span className="inline-flex items-center gap-2">
                <span
                  className="inline-block size-3.5 rounded-md bg-amber-300 ring-1 ring-amber-500/60"
                  aria-hidden
                />
                ในช่วงนี้มีการจองแล้วในระบบ
              </span>
              <span
                className={cn(
                  "hidden sm:inline",
                  light ? "text-muted-foreground/90" : "text-card/45"
                )}
              >
                วันนี้มีกรอบเน้นสีพิเศษ
              </span>
            </div>
          </div>
        )}

        {refreshedAt && data?.configured && !data.error && (
          <p
            className={cn(
              "mt-5 border-t pt-4 text-center text-[0.6875rem]",
              light ? "border-border text-muted-foreground" : "border-card/15 text-card/45"
            )}
          >
            อัปเดตจากระบบจอง Airbnb เมื่อ {refreshedAt}
          </p>
        )}
      </div>
    </div>
  )
}
