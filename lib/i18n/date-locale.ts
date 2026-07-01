import { enUS, th, zhCN } from "date-fns/locale"
import type { Locale } from "@/i18n/routing"

export function getDateFnsLocale(locale: Locale) {
  switch (locale) {
    case "en":
      return enUS
    case "zh":
      return zhCN
    default:
      return th
  }
}

export function formatYearDisplay(locale: Locale, gregYear: string): string {
  if (locale === "th") {
    return `พ.ศ. ${Number(gregYear) + 543} · ${gregYear}`
  }
  return gregYear
}
