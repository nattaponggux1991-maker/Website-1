"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns"
import { th } from "date-fns/locale"
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Loader2,
  LogIn,
  LogOut,
  Lock,
  Pencil,
  Phone,
  Plus,
  Save,
  ShieldAlert,
  Trash2,
  Wallet,
  X,
} from "lucide-react"

import type { ICalMergedEventRow } from "@/lib/airbnb-ical-merge"
import { cn } from "@/lib/utils"

import {
  MANUAL_BOOKING_SOURCES,
  formatPriceTHB,
  manualBookingSourceLabel,
  type ManualBooking,
  type ManualBookingSource,
} from "@/lib/manual-bookings-shared"

type SessionState =
  | { status: "loading" }
  | { status: "ready"; configured: boolean; authenticated: boolean }

type Toast = { kind: "success" | "error"; text: string } | null

const inputClass =
  "w-full rounded-md border bg-background px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"

export function AdminApp() {
  const [session, setSession] = useState<SessionState>({ status: "loading" })

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/session", { cache: "no-store" })
      const json = (await res.json()) as { configured: boolean; authenticated: boolean }
      setSession({ status: "ready", configured: json.configured, authenticated: json.authenticated })
    } catch {
      setSession({ status: "ready", configured: false, authenticated: false })
    }
  }, [])

  useEffect(() => {
    refreshSession()
  }, [refreshSession])

  if (session.status === "loading") {
    return (
      <div className="mx-auto flex min-h-screen max-w-md items-center justify-center px-6">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
          <span>กำลังตรวจสอบระบบ…</span>
        </div>
      </div>
    )
  }

  if (!session.configured) {
    return <NotConfiguredCard />
  }

  if (!session.authenticated) {
    return <LoginCard onLoggedIn={refreshSession} />
  }

  return <Dashboard onLoggedOut={refreshSession} />
}

function NotConfiguredCard() {
  return (
    <div className="mx-auto flex min-h-screen max-w-xl items-center justify-center px-6">
      <div className="w-full rounded-2xl border-2 border-amber-300/60 bg-amber-50/80 p-8 shadow-xl shadow-amber-900/[0.05]">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-amber-200/80 text-amber-700 ring-2 ring-amber-300/60">
            <ShieldAlert className="size-6" />
          </div>
          <h1 className="text-xl font-bold">ยังไม่ได้ตั้งค่าแอดมิน</h1>
        </div>
        <p className="mb-3 text-sm text-muted-foreground">
          กรุณากำหนดค่าต่อไปนี้ในไฟล์ <code className="mx-1 rounded bg-white/80 px-1.5 py-0.5 text-foreground">.env.local</code> (หรือ Environment Variables บน Vercel/Netlify) แล้วรีสตาร์ทเซิร์ฟเวอร์
        </p>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-neutral-900 p-4 text-[12px] leading-6 text-amber-100">
{`# รหัสผ่านเข้าหน้าแอดมิน
ADMIN_PASSWORD=ตั้งรหัสผ่านที่จำได้ของคุณ

# ความลับสำหรับเซ็นคุกกี้ session — สุ่มยาว >= 32 ตัวอักษร
ADMIN_SECRET=สุ่มอักษรยาวอย่างน้อย32ตัว`}
        </pre>
        <p className="mt-4 text-xs text-muted-foreground">
          เคล็ดลับ: ใช้คำสั่ง <code className="mx-1 rounded bg-white/80 px-1.5 py-0.5 text-foreground">openssl rand -hex 32</code> หรือสุ่มจากเครื่องมือออนไลน์ที่เชื่อถือได้
        </p>
      </div>
    </div>
  )
}

function LoginCard({ onLoggedIn }: { onLoggedIn: () => void }) {
  const [password, setPassword] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      })
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null
        setError(data?.error || "เข้าสู่ระบบไม่สำเร็จ")
        return
      }
      onLoggedIn()
    } catch {
      setError("เครือข่ายมีปัญหา ลองอีกครั้ง")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md items-center justify-center px-6 py-10">
      <div className="w-full rounded-2xl border bg-card p-8 shadow-xl shadow-amber-900/[0.06]">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <div className="flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md shadow-primary/30">
            <Lock className="size-7" />
          </div>
          <h1 className="text-2xl font-bold">เข้าสู่ระบบจัดการตารางจอง</h1>
          <p className="text-sm text-muted-foreground">
            BK Luxury Pool Villa — สำหรับแอดมินเท่านั้น
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="admin-pwd" className="text-sm font-medium">
              รหัสผ่าน
            </label>
            <input
              id="admin-pwd"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoFocus
              className={inputClass}
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-red-50 px-3 py-2 text-sm text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || password.length === 0}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50"
          >
            {submitting ? <Loader2 className="size-4 animate-spin" /> : <LogIn className="size-4" />}
            เข้าสู่ระบบ
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          กลับหน้าหลัก{" "}
          <a href="/" className="font-medium text-primary hover:underline">
            BK Luxury Pool Villa
          </a>
        </p>
      </div>
    </div>
  )
}

type IcalApiPayload = {
  configured: boolean
  updatedAt?: string
  events: ICalMergedEventRow[]
  error?: string
}

function Dashboard({ onLoggedOut }: { onLoggedOut: () => void }) {
  const [bookings, setBookings] = useState<ManualBooking[]>([])
  const [icalEvents, setIcalEvents] = useState<ICalMergedEventRow[]>([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState<Toast>(null)

  const showToast = useCallback((t: Toast) => {
    setToast(t)
    if (t) {
      setTimeout(() => setToast(null), 4000)
    }
  }, [])

  const fetchAll = useCallback(async () => {
    setLoading(true)
    try {
      const [mbRes, icalRes] = await Promise.all([
        fetch("/api/admin/manual-bookings", { cache: "no-store" }),
        fetch("/api/booking/airbnb-ical", { cache: "no-store" }),
      ])

      if (mbRes.status === 401) {
        onLoggedOut()
        return
      }

      const mb = (await mbRes.json()) as { bookings?: ManualBooking[] }
      setBookings(mb.bookings ?? [])

      if (icalRes.ok) {
        const ical = (await icalRes.json()) as IcalApiPayload
        setIcalEvents(ical.events ?? [])
      }
    } catch {
      showToast({ kind: "error", text: "โหลดข้อมูลไม่สำเร็จ ลองรีเฟรช" })
    } finally {
      setLoading(false)
    }
  }, [onLoggedOut, showToast])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" })
    onLoggedOut()
  }

  const handleCreated = (b: ManualBooking) => {
    setBookings((prev) =>
      [...prev, b].sort((a, c) => a.startDate.localeCompare(c.startDate))
    )
    showToast({
      kind: "success",
      text: `เพิ่มตารางจอง ${format(parseISO(b.startDate), "d MMM", { locale: th })} – ${format(parseISO(b.endDate), "d MMM yyyy", { locale: th })} แล้ว`,
    })
  }

  const handleUpdated = (b: ManualBooking) => {
    setBookings((prev) =>
      prev
        .map((x) => (x.id === b.id ? b : x))
        .sort((a, c) => a.startDate.localeCompare(c.startDate))
    )
    showToast({ kind: "success", text: "อัปเดตรายการจองแล้ว" })
  }

  const handleDelete = async (id: string) => {
    if (!confirm("ยืนยันยกเลิกรายการจองนี้?")) return
    try {
      const res = await fetch(`/api/admin/manual-bookings/${id}`, { method: "DELETE" })
      if (!res.ok) {
        if (res.status === 401) {
          onLoggedOut()
          return
        }
        const data = (await res.json().catch(() => null)) as { error?: string } | null
        showToast({ kind: "error", text: data?.error || "ลบไม่สำเร็จ" })
        return
      }
      setBookings((prev) => prev.filter((b) => b.id !== id))
      showToast({ kind: "success", text: "ลบรายการจองแล้ว" })
    } catch {
      showToast({ kind: "error", text: "เครือข่ายมีปัญหา" })
    }
  }

  const airbnbOnly = useMemo(
    () =>
      icalEvents
        .filter((ev) => !ev.uid.startsWith("manual:"))
        .sort((a, b) => a.start.localeCompare(b.start)),
    [icalEvents]
  )

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6">
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4 border-b pb-6">
        <div className="flex items-start gap-4">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md shadow-primary/30">
            <CalendarDays className="size-6" />
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.12em] text-primary">
              แอดมิน · จัดการตารางจอง
            </p>
            <h1 className="text-2xl font-bold leading-tight md:text-[1.65rem]">
              เพิ่ม / แก้ไข / ยกเลิก รายการจอง
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              จองตรง / Booking.com / Agoda / ช่องทางอื่น — รายการที่เพิ่มจะแสดงเป็นวันที่ <strong className="text-foreground">"จองแล้ว"</strong> บนปฏิทินสาธารณะทันที
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/"
            className="inline-flex h-9 items-center gap-2 rounded-md border bg-background px-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
          >
            <ExternalLink className="size-4" />
            ดูหน้าหลัก
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-9 items-center gap-2 rounded-md border bg-background px-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
          >
            <LogOut className="size-4" />
            ออกจากระบบ
          </button>
        </div>
      </header>

      {toast && (
        <div
          role="status"
          className={cn(
            "mb-6 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-sm",
            toast.kind === "success"
              ? "border-emerald-300/60 bg-emerald-50 text-emerald-800"
              : "border-destructive/30 bg-red-50 text-destructive"
          )}
        >
          {toast.kind === "success" ? (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <section className="lg:col-span-2">
          <CreateBookingForm onCreated={handleCreated} onUnauthorized={onLoggedOut} />
        </section>

        <section className="space-y-6 lg:col-span-3">
          <ManualBookingsList
            bookings={bookings}
            loading={loading}
            onUpdated={handleUpdated}
            onDelete={handleDelete}
            onUnauthorized={onLoggedOut}
          />
          <AirbnbReadOnlyList events={airbnbOnly} />
        </section>
      </div>
    </div>
  )
}

type FormState = {
  startDate: string
  endDate: string
  source: ManualBookingSource
  guestName: string
  phone: string
  price: string
  note: string
}

function emptyFormState(): FormState {
  const todayISO = format(new Date(), "yyyy-MM-dd")
  const d = new Date()
  d.setDate(d.getDate() + 1)
  const tomorrowISO = format(d, "yyyy-MM-dd")
  return {
    startDate: todayISO,
    endDate: tomorrowISO,
    source: "direct",
    guestName: "",
    phone: "",
    price: "",
    note: "",
  }
}

function bookingToFormState(b: ManualBooking): FormState {
  return {
    startDate: b.startDate,
    endDate: b.endDate,
    source: b.source,
    guestName: b.guestName ?? "",
    phone: b.phone ?? "",
    price: b.price !== null ? String(b.price) : "",
    note: b.note ?? "",
  }
}

function formStateToPayload(state: FormState) {
  return {
    startDate: state.startDate,
    endDate: state.endDate,
    source: state.source,
    guestName: state.guestName.trim() || null,
    phone: state.phone.trim() || null,
    price: state.price.trim() === "" ? null : Number(state.price),
    note: state.note.trim() || null,
  }
}

function BookingFormFields({
  state,
  setState,
  idPrefix,
  showNights = true,
}: {
  state: FormState
  setState: React.Dispatch<React.SetStateAction<FormState>>
  idPrefix: string
  showNights?: boolean
}) {
  const nights = useMemo(() => {
    try {
      const a = parseISO(state.startDate)
      const b = parseISO(state.endDate)
      const diff = differenceInCalendarDays(b, a)
      return diff > 0 ? diff : 0
    } catch {
      return 0
    }
  }, [state.startDate, state.endDate])

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setState((s) => ({ ...s, [key]: value }))

  /** เลือกเช็กอินได้อิสระ — ถ้าทับ/หลังเช็กเอาต์ ดันเช็กเอาต์ออกไป 1 คืน */
  const handleCheckInChange = (next: string) => {
    setState((s) => {
      if (!next) return { ...s, startDate: next }
      if (next >= s.endDate) {
        const nextEnd = format(addDays(parseISO(next), 1), "yyyy-MM-dd")
        return { ...s, startDate: next, endDate: nextEnd }
      }
      return { ...s, startDate: next }
    })
  }

  /** เลือกเช็กเอาต์ — ถ้าก่อน/เท่ากับเช็กอิน ดึงเช็กอินกลับ 1 คืน */
  const handleCheckOutChange = (next: string) => {
    setState((s) => {
      if (!next) return { ...s, endDate: next }
      if (next <= s.startDate) {
        const nextStart = format(addDays(parseISO(next), -1), "yyyy-MM-dd")
        return { ...s, startDate: nextStart, endDate: next }
      }
      return { ...s, endDate: next }
    })
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor={`${idPrefix}-check-in`} className="text-sm font-medium">
            เช็กอิน
          </label>
          <input
            id={`${idPrefix}-check-in`}
            type="date"
            required
            value={state.startDate}
            onChange={(e) => handleCheckInChange(e.target.value)}
            className={inputClass}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${idPrefix}-check-out`} className="text-sm font-medium">
            เช็กเอาต์
          </label>
          <input
            id={`${idPrefix}-check-out`}
            type="date"
            required
            value={state.endDate}
            onChange={(e) => handleCheckOutChange(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      {showNights && nights > 0 && (
        <p className="text-xs text-muted-foreground">
          ระยะเข้าพัก <strong className="text-foreground">{nights} คืน</strong>
        </p>
      )}

      <div className="space-y-1.5">
        <label htmlFor={`${idPrefix}-source`} className="text-sm font-medium">
          ช่องทางที่จอง
        </label>
        <select
          id={`${idPrefix}-source`}
          value={state.source}
          onChange={(e) => set("source", e.target.value as ManualBookingSource)}
          className={inputClass}
        >
          {MANUAL_BOOKING_SOURCES.map((s) => (
            <option key={s} value={s}>
              {manualBookingSourceLabel(s)}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor={`${idPrefix}-guest-name`} className="text-sm font-medium">
          ชื่อผู้จอง <span className="text-muted-foreground">(ทางเลือก)</span>
        </label>
        <input
          id={`${idPrefix}-guest-name`}
          type="text"
          value={state.guestName}
          maxLength={120}
          onChange={(e) => set("guestName", e.target.value)}
          placeholder="เช่น คุณสมชาย ใจดี"
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor={`${idPrefix}-phone`} className="text-sm font-medium">
            เบอร์ติดต่อ <span className="text-muted-foreground">(ทางเลือก)</span>
          </label>
          <input
            id={`${idPrefix}-phone`}
            type="tel"
            value={state.phone}
            maxLength={40}
            onChange={(e) => set("phone", e.target.value)}
            placeholder="081-234-5678"
            inputMode="tel"
            className={inputClass}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor={`${idPrefix}-price`} className="text-sm font-medium">
            ราคาขายบ้าน <span className="text-muted-foreground">(บาท)</span>
          </label>
          <input
            id={`${idPrefix}-price`}
            type="number"
            min={0}
            step="100"
            inputMode="decimal"
            value={state.price}
            onChange={(e) => set("price", e.target.value)}
            placeholder="เช่น 12000"
            className={inputClass}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor={`${idPrefix}-note`} className="text-sm font-medium">
          หมายเหตุภายใน <span className="text-muted-foreground">(ทางเลือก)</span>
        </label>
        <textarea
          id={`${idPrefix}-note`}
          value={state.note}
          maxLength={500}
          onChange={(e) => set("note", e.target.value)}
          placeholder="เช่น เลขออเดอร์ Booking.com #12345 หรือมัดจำ 3,000"
          rows={3}
          className={cn(inputClass, "resize-y")}
        />
      </div>
    </div>
  )
}

function CreateBookingForm({
  onCreated,
  onUnauthorized,
}: {
  onCreated: (b: ManualBooking) => void
  onUnauthorized: () => void
}) {
  const [state, setState] = useState<FormState>(() => emptyFormState())
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const nights = useMemo(() => {
    try {
      const diff = differenceInCalendarDays(parseISO(state.endDate), parseISO(state.startDate))
      return diff > 0 ? diff : 0
    } catch {
      return 0
    }
  }, [state.startDate, state.endDate])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch("/api/admin/manual-bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formStateToPayload(state)),
      })
      if (res.status === 401) {
        onUnauthorized()
        return
      }
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null
        setError(data?.error || "บันทึกไม่สำเร็จ")
        return
      }
      const data = (await res.json()) as { booking: ManualBooking }
      onCreated(data.booking)
      setState(emptyFormState())
    } catch {
      setError("เครือข่ายมีปัญหา ลองอีกครั้ง")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="rounded-2xl border bg-card p-6 shadow-sm">
      <h2 className="mb-1 text-lg font-bold">เพิ่มตารางจองใหม่</h2>
      <p className="mb-5 text-sm text-muted-foreground">
        กรอกวันที่ ช่องทาง และรายละเอียดที่ต้องการเก็บไว้
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <BookingFormFields state={state} setState={setState} idPrefix="create" />

        {error && (
          <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-red-50 px-3 py-2 text-sm text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || nights <= 0}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50"
        >
          {submitting ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
          เพิ่มลงตารางจอง
        </button>
      </form>
    </div>
  )
}

function ManualBookingsList({
  bookings,
  loading,
  onUpdated,
  onDelete,
  onUnauthorized,
}: {
  bookings: ManualBooking[]
  loading: boolean
  onUpdated: (b: ManualBooking) => void
  onDelete: (id: string) => void
  onUnauthorized: () => void
}) {
  const [editingId, setEditingId] = useState<string | null>(null)

  return (
    <div className="rounded-2xl border bg-card p-6 shadow-sm">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">รายการจองที่เพิ่มเอง</h2>
          <p className="text-sm text-muted-foreground">
            กดแก้ไขเพื่อปรับวันที่/รายละเอียด หรือยกเลิกเพื่อปลดล็อกวันที่บนปฏิทินสาธารณะ
          </p>
        </div>
        <span className="rounded-full border bg-muted/50 px-2.5 py-0.5 text-xs font-medium">
          {bookings.length} รายการ
        </span>
      </div>

      {loading ? (
        <div className="py-10 text-center text-sm text-muted-foreground">
          <Loader2 className="mx-auto size-5 animate-spin" />
          <p className="mt-2">กำลังโหลด…</p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-muted/30 px-5 py-10 text-center">
          <CalendarDays className="mx-auto mb-3 size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            ยังไม่มีรายการจองที่เพิ่มเอง — กรอกฟอร์มด้านซ้ายเพื่อเริ่มต้น
          </p>
        </div>
      ) : (
        <ul className="divide-y rounded-xl border">
          {bookings.map((b) =>
            editingId === b.id ? (
              <li key={b.id} className="bg-amber-50/40 p-4">
                <EditBookingForm
                  booking={b}
                  onCancel={() => setEditingId(null)}
                  onSaved={(saved) => {
                    onUpdated(saved)
                    setEditingId(null)
                  }}
                  onUnauthorized={onUnauthorized}
                />
              </li>
            ) : (
              <li
                key={b.id}
                className="flex flex-wrap items-start justify-between gap-3 p-4 hover:bg-muted/30"
              >
                <BookingViewDetails booking={b} />
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingId(b.id)}
                    className="inline-flex items-center gap-1.5 rounded-md border bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent hover:text-accent-foreground"
                  >
                    <Pencil className="size-3.5" />
                    แก้ไข
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(b.id)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-destructive/30 bg-red-50 px-3 py-1.5 text-xs font-medium text-destructive transition-colors hover:bg-red-100"
                  >
                    <Trash2 className="size-3.5" />
                    ยกเลิก
                  </button>
                </div>
              </li>
            )
          )}
        </ul>
      )}
    </div>
  )
}

function BookingViewDetails({ booking: b }: { booking: ManualBooking }) {
  const priceText = formatPriceTHB(b.price)
  const nights = useMemo(() => {
    try {
      const diff = differenceInCalendarDays(parseISO(b.endDate), parseISO(b.startDate))
      return diff > 0 ? diff : 0
    } catch {
      return 0
    }
  }, [b.startDate, b.endDate])

  return (
    <div className="min-w-0 space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold tabular-nums">
          {format(parseISO(b.startDate), "d MMM", { locale: th })}
          {" – "}
          {format(parseISO(b.endDate), "d MMM yyyy", { locale: th })}
        </span>
        {nights > 0 && (
          <span className="text-xs text-muted-foreground">({nights} คืน)</span>
        )}
        <span className="rounded-full bg-amber-200/70 px-2 py-0.5 text-[11px] font-semibold text-amber-900 ring-1 ring-amber-500/40">
          {manualBookingSourceLabel(b.source)}
        </span>
      </div>

      {b.guestName && (
        <p className="text-sm">
          <span className="text-muted-foreground">ผู้จอง:</span>{" "}
          <span className="font-medium">{b.guestName}</span>
        </p>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        {b.phone && (
          <span className="inline-flex items-center gap-1.5">
            <Phone className="size-3.5 text-muted-foreground" aria-hidden />
            <a href={`tel:${b.phone}`} className="font-medium hover:underline">
              {b.phone}
            </a>
          </span>
        )}
        {priceText && (
          <span className="inline-flex items-center gap-1.5">
            <Wallet className="size-3.5 text-muted-foreground" aria-hidden />
            <span className="font-medium tabular-nums">{priceText}</span>
          </span>
        )}
      </div>

      {b.note && (
        <p className="text-sm text-muted-foreground">
          <span className="text-muted-foreground/80">หมายเหตุ:</span> {b.note}
        </p>
      )}

      <p className="text-[11px] text-muted-foreground/80">
        เพิ่มเมื่อ {format(parseISO(b.createdAt), "d MMM yyyy HH:mm", { locale: th })}
        {b.updatedAt && (
          <>
            {" · แก้ไขล่าสุด "}
            {format(parseISO(b.updatedAt), "d MMM yyyy HH:mm", { locale: th })}
          </>
        )}
      </p>
    </div>
  )
}

function EditBookingForm({
  booking,
  onSaved,
  onCancel,
  onUnauthorized,
}: {
  booking: ManualBooking
  onSaved: (b: ManualBooking) => void
  onCancel: () => void
  onUnauthorized: () => void
}) {
  const [state, setState] = useState<FormState>(() => bookingToFormState(booking))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const nights = useMemo(() => {
    try {
      const diff = differenceInCalendarDays(parseISO(state.endDate), parseISO(state.startDate))
      return diff > 0 ? diff : 0
    } catch {
      return 0
    }
  }, [state.startDate, state.endDate])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch(`/api/admin/manual-bookings/${booking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formStateToPayload(state)),
      })
      if (res.status === 401) {
        onUnauthorized()
        return
      }
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null
        setError(data?.error || "บันทึกไม่สำเร็จ")
        return
      }
      const data = (await res.json()) as { booking: ManualBooking }
      onSaved(data.booking)
    } catch {
      setError("เครือข่ายมีปัญหา ลองอีกครั้ง")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-700">
        <Pencil className="size-3.5" />
        แก้ไขรายการจอง
      </div>

      <BookingFormFields state={state} setState={setState} idPrefix={`edit-${booking.id}`} />

      {error && (
        <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-red-50 px-3 py-2 text-sm text-destructive">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={submitting || nights <= 0}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-colors hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50"
        >
          {submitting ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          บันทึกการแก้ไข
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-md border bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50"
        >
          <X className="size-4" />
          ยกเลิก
        </button>
      </div>
    </form>
  )
}

function AirbnbReadOnlyList({ events }: { events: ICalMergedEventRow[] }) {
  const upcoming = useMemo(() => {
    const now = Date.now()
    return events
      .filter((ev) => Date.parse(ev.end) >= now)
      .slice(0, 12)
  }, [events])

  return (
    <div className="rounded-2xl border bg-card p-6 shadow-sm">
      <div className="mb-3 flex items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">การจองจากปฏิทิน Airbnb</h2>
          <p className="text-sm text-muted-foreground">
            ซิงก์อัตโนมัติจากฟีด Airbnb — แก้ไขได้ในแอป Airbnb เท่านั้น
          </p>
        </div>
        <span className="rounded-full border bg-muted/50 px-2.5 py-0.5 text-xs font-medium">
          {upcoming.length} รายการล่วงหน้า
        </span>
      </div>

      {upcoming.length === 0 ? (
        <p className="rounded-xl border border-dashed bg-muted/30 py-6 text-center text-sm text-muted-foreground">
          ยังไม่มีการจองจาก Airbnb ในอนาคต
        </p>
      ) : (
        <ul className="divide-y rounded-xl border">
          {upcoming.map((ev) => (
            <li key={ev.uid} className="flex items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="font-semibold tabular-nums">
                  {format(parseISO(ev.start), "d MMM", { locale: th })}
                  {" – "}
                  {format(parseISO(ev.end), "d MMM yyyy", { locale: th })}
                </p>
                {ev.summary && (
                  <p className="truncate text-xs text-muted-foreground">{ev.summary}</p>
                )}
              </div>
              <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-800 ring-1 ring-rose-300/60">
                Airbnb
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
