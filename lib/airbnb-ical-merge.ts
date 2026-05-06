import { endOfDay, isBefore, parseISO, startOfMonth, subMonths } from "date-fns"

/** เรคคอร์ดที่ส่งจาก API และใช้ merge ใน client/server */
export type ICalMergedEventRow = {
  uid: string
  start: string
  end: string
  dateOnly: boolean
  summary: string | null
}

export const AIRBNB_ICAL_MERGE_MONTHS_KEEP = 2

/**
 * Airbnb / node-ical บางเหตุการณ์ไม่มี UID ใน ICS — เดิมใช้ randomUUID จึง merge เก็บ snapshot ไม่ได้
 * ใช้คีย์จากช่วงเวลากับชนิดวันที่ ให้เหมือนกันทุกครั้งที่เห็นจองจากฟีด
 */
export function icalStableMergeKey(ev: Pick<ICalMergedEventRow, "uid" | "start" | "end" | "dateOnly">): string {
  const ext = typeof ev.uid === "string" ? ev.uid.trim() : ""
  if (
    ext.length > 8 &&
    (ext.includes("@") ||
      /^[a-z]{2}[0-9]+@guest\.booking\.today$/i.test(ext) ||
      /airbnb/i.test(ext))
  ) {
    return `ext:${ext}`
  }
  return `rng:${ev.dateOnly ? 1 : 0}:${ev.start}:${ev.end}`
}

export function pruneIcalMergedEvents(
  events: ICalMergedEventRow[],
  now = new Date()
): ICalMergedEventRow[] {
  const cutoff = startOfMonth(subMonths(now, AIRBNB_ICAL_MERGE_MONTHS_KEEP))
  return events.filter((ev) => {
    const end = parseISO(ev.end)
    if (Number.isNaN(end.getTime())) return false
    return !isBefore(endOfDay(end), cutoff)
  })
}

/** จาก ICS — UID จริงจาก Airbnb หรือคีย์จากช่วง เพื่อไม่สุ่มใหม่ทุกครั้ง */
export function normalizedIcalUid(
  rawUid: unknown,
  startISO: string,
  endISO: string,
  dateOnly: boolean
): string {
  const trimmed = typeof rawUid === "string" ? rawUid.trim() : ""
  const row: Pick<ICalMergedEventRow, "uid" | "start" | "end" | "dateOnly"> = {
    uid: trimmed,
    start: startISO,
    end: endISO,
    dateOnly,
  }
  const k = icalStableMergeKey(row)
  if (k.startsWith("ext:")) return trimmed
  return `rng:${dateOnly ? 1 : 0}:${startISO}:${endISO}`
}

/** incoming มีคีย์เดียวกับเก่าจะแทนที่ (ข้อมูลล่าสุดจาก Airbnb) เหตุที่หายจากฟีดเพราะผ่านไปแล้วยังคงจาก persisted */
export function mergeIcalSnapshots(
  persisted: ICalMergedEventRow[],
  incoming: ICalMergedEventRow[]
): ICalMergedEventRow[] {
  const map = new Map<string, ICalMergedEventRow>()
  for (const e of persisted) map.set(icalStableMergeKey(e), e)
  for (const e of incoming) map.set(icalStableMergeKey(e), e)
  const merged = pruneIcalMergedEvents([...map.values()])
  merged.sort((a, b) => Date.parse(a.start) - Date.parse(b.start))
  return merged
}
