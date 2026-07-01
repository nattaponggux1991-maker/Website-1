"use client"

import Image from "next/image"
import { Heart } from "lucide-react"
import { useTranslations } from "next-intl"

export function Footer() {
  const t = useTranslations("footer")
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-foreground text-card border-t border-card/10">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex shrink-0 items-center">
            <div className="rounded-lg bg-card p-2 ring-1 ring-card/40">
              <Image
                src="/logo-bk-luxury.png"
                alt="BK Luxury Pool Villa Pattaya"
                width={200}
                height={260}
                className="h-14 w-auto object-contain md:h-[4.25rem]"
                sizes="160px"
              />
            </div>
          </div>

          <p className="text-sm text-card/60 flex items-center gap-1">
            {t("copyright", { year: currentYear })}
            <Heart className="w-4 h-4 text-primary fill-primary" />
          </p>
        </div>
      </div>
    </footer>
  )
}
