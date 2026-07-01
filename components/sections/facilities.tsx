"use client"

import {
  Waves,
  Wifi,
  Car,
  Utensils,
  Tv,
  Wind,
  Fan,
  Shirt,
  ShieldCheck,
  Trees,
  Sparkles,
  Dumbbell,
} from "lucide-react"
import { useTranslations } from "next-intl"

const FACILITY_KEYS = [
  { key: "pool", icon: Waves },
  { key: "jacuzzi", icon: Sparkles },
  { key: "wifi", icon: Wifi },
  { key: "parking", icon: Car },
  { key: "kitchen", icon: Utensils },
  { key: "tv", icon: Tv },
  { key: "ac", icon: Wind },
  { key: "hairDryer", icon: Fan },
  { key: "washer", icon: Shirt },
  { key: "security", icon: ShieldCheck },
  { key: "garden", icon: Trees },
  { key: "outdoor", icon: Dumbbell },
] as const

export function FacilitiesSection() {
  const t = useTranslations("facilities")

  return (
    <section id="facilities" className="py-20 md:py-32 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium mb-4">
            {t("badge")}
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4">{t("title")}</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">{t("description")}</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {FACILITY_KEYS.map(({ key, icon: Icon }) => (
            <div
              key={key}
              className="group flex h-full min-h-[10.5rem] flex-col items-center justify-center rounded-2xl border border-border bg-card p-6 text-center transition-all duration-300 hover:border-primary/30 hover:shadow-lg md:min-h-[11rem]"
            >
              <div className="mb-3 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 transition-all duration-300 group-hover:scale-110 group-hover:bg-primary">
                <Icon className="h-6 w-6 text-primary transition-colors group-hover:text-primary-foreground" />
              </div>
              <h3 className="mb-1.5 font-semibold text-foreground">{t(`items.${key}.name`)}</h3>
              <p className="max-w-[14rem] text-xs leading-relaxed text-muted-foreground/80">
                {t(`items.${key}.description`)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
