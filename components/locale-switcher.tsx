"use client"

import { useLocale, useTranslations } from "next-intl"
import { usePathname, useRouter } from "next/navigation"
import { Globe } from "lucide-react"

import { cn } from "@/lib/utils"
import { routing, type Locale } from "@/i18n/routing"

const LOCALE_LABELS: Record<Locale, string> = {
  th: "ไทย",
  en: "EN",
  zh: "中文",
}

export function LocaleSwitcher({ isScrolled }: { isScrolled: boolean }) {
  const t = useTranslations("localeSwitcher")
  const locale = useLocale() as Locale
  const pathname = usePathname()
  const router = useRouter()

  const switchLocale = (next: Locale) => {
    if (next === locale) return
    const segments = pathname.split("/")
    segments[1] = next
    router.push(segments.join("/") || `/${next}`)
  }

  return (
    <div
      className="flex items-center gap-0.5 rounded-full border p-0.5"
      role="group"
      aria-label={t("label")}
    >
      <Globe
        className={cn(
          "ml-2 size-3.5 shrink-0",
          isScrolled ? "text-muted-foreground" : "text-card/70"
        )}
        aria-hidden
      />
      {routing.locales.map((loc) => (
        <button
          key={loc}
          type="button"
          onClick={() => switchLocale(loc)}
          className={cn(
            "rounded-full px-2.5 py-1 text-xs font-semibold transition-colors",
            locale === loc
              ? "bg-primary text-primary-foreground shadow-sm"
              : isScrolled
                ? "text-muted-foreground hover:text-foreground"
                : "text-card/80 hover:text-card"
          )}
          aria-current={locale === loc ? "true" : undefined}
        >
          {LOCALE_LABELS[loc]}
        </button>
      ))}
    </div>
  )
}
