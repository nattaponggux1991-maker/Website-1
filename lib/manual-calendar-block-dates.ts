import { format } from "date-fns"

/** วันที่ปิดตารางด้วยมือ — โชว์เป็นพื้นเหลืองเหมือนมีการจองในปฏิทิน */
export const MANUALLY_BLOCKED_DATES_ISO = [
  "2026-05-01",
  "2026-05-02",
  "2026-05-03",
  "2026-05-06",
  "2026-06-01",
  "2026-06-02",
] as const

const manuallyBlockedDatesSet = new Set<string>(MANUALLY_BLOCKED_DATES_ISO)

export function isManualCalendarBlockedDay(day: Date): boolean {
  return manuallyBlockedDatesSet.has(format(day, "yyyy-MM-dd"))
}
