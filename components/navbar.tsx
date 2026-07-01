"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Menu, X, Home, Bed, Image as ImageIcon, MapPin, Phone, CalendarDays } from "lucide-react"
import { useTranslations } from "next-intl"

import { LocaleSwitcher } from "@/components/locale-switcher"
import { cn } from "@/lib/utils"

const navKeys = [
  { href: "#home", key: "home" as const, icon: Home },
  { href: "#rooms", key: "rooms" as const, icon: Bed },
  { href: "#facilities", key: "facilities" as const, icon: MapPin },
  { href: "#gallery", key: "gallery" as const, icon: ImageIcon },
  { href: "#booking", key: "booking" as const, icon: CalendarDays },
  { href: "#contact", key: "contact" as const, icon: Phone },
]

const SECTION_IDS = navKeys.map((item) => item.href.slice(1))
const ACTIVE_FALLBACK_PROBE_Y = 118
const NAV_PROBE_OFFSET_PX = 28

function activeSectionFromViewport(): string {
  if (typeof window === "undefined") return SECTION_IDS[0]

  let probeY = ACTIVE_FALLBACK_PROBE_Y
  const navEl = document.getElementById("site-navbar")
  if (navEl != null) {
    probeY = navEl.getBoundingClientRect().bottom + NAV_PROBE_OFFSET_PX
  }

  for (const id of SECTION_IDS) {
    const el = document.getElementById(id)
    if (!el) continue
    const { top: t, bottom: b } = el.getBoundingClientRect()
    if (probeY >= t && probeY < b) {
      return id
    }
  }

  let fallback = SECTION_IDS[0]
  for (const id of SECTION_IDS) {
    const el = document.getElementById(id)
    if (!el) continue
    if (el.getBoundingClientRect().top <= probeY) {
      fallback = id
    }
  }
  return fallback
}

export function Navbar() {
  const t = useTranslations("nav")
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState("home")

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
      setActiveSection(activeSectionFromViewport())
    }

    const onScrollEnd = () => setActiveSection(activeSectionFromViewport())

    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    window.addEventListener("scrollend", onScrollEnd)
    requestAnimationFrame(() => setActiveSection(activeSectionFromViewport()))

    return () => {
      window.removeEventListener("scroll", handleScroll)
      window.removeEventListener("scrollend", onScrollEnd)
    }
  }, [])

  const handleNavClick = (href: string) => {
    setIsMobileMenuOpen(false)
    const id = href.slice(1) || "home"
    setActiveSection(id)

    const element = document.querySelector(href)
    if (element) {
      element.scrollIntoView({ behavior: "smooth" })
      window.setTimeout(() => setActiveSection(activeSectionFromViewport()), 560)
    }
  }

  return (
    <>
      <nav
        id="site-navbar"
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
          isScrolled
            ? "bg-card/95 backdrop-blur-md shadow-lg border-b border-primary/20"
            : "bg-transparent"
        )}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 md:h-20 gap-2">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault()
                handleNavClick("#home")
              }}
              className="flex items-center group shrink-0"
              aria-label={t("logoAria")}
            >
              <span
                className={cn(
                  "inline-flex shrink-0 items-center rounded-lg p-1.5 shadow-md ring-1 transition-transform group-hover:scale-[1.02]",
                  isScrolled ? "bg-white ring-border/40" : "bg-white/95 ring-black/15"
                )}
              >
                <Image
                  src="/logo-bk-luxury.png"
                  alt="BK Luxury Pool Villa Pattaya"
                  width={200}
                  height={260}
                  className="h-9 w-auto object-contain object-left md:h-11"
                  priority
                  sizes="(max-width: 768px) 120px, 140px"
                />
              </span>
            </a>

            <div className="hidden lg:flex items-center gap-1">
              {navKeys.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault()
                    handleNavClick(item.href)
                  }}
                  className={cn(
                    "px-4 py-2 rounded-full text-sm font-medium transition-all duration-300",
                    activeSection === item.href.slice(1)
                      ? "bg-primary text-primary-foreground shadow-md"
                      : isScrolled
                        ? "text-foreground hover:bg-primary/10 hover:text-primary"
                        : "text-card hover:bg-card/20"
                  )}
                >
                  {t(item.key)}
                </a>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-3">
              <LocaleSwitcher isScrolled={isScrolled} />
              <a
                href="#booking"
                onClick={(e) => {
                  e.preventDefault()
                  handleNavClick("#booking")
                }}
                className="animate-booking-lure relative rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg outline-none ring-offset-2 transition-colors hover:bg-accent hover:shadow-xl focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-background"
              >
                {t("bookNow")}
              </a>
            </div>

            <div className="flex items-center gap-2 md:hidden">
              <LocaleSwitcher isScrolled={isScrolled} />
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className={cn(
                  "p-2 rounded-xl transition-colors",
                  isScrolled ? "text-foreground hover:bg-muted" : "text-card hover:bg-card/20"
                )}
                aria-label={t("toggleMenu")}
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div
        className={cn(
          "fixed inset-0 z-40 lg:hidden transition-all duration-300",
          isMobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
      >
        <div
          className="absolute inset-0 bg-foreground/50 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
        <div
          className={cn(
            "absolute top-16 right-4 left-4 bg-card rounded-2xl shadow-2xl p-4 transition-all duration-300",
            isMobileMenuOpen ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"
          )}
        >
          {navKeys.map((item) => {
            const Icon = item.icon
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault()
                  handleNavClick(item.href)
                }}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-colors",
                  activeSection === item.href.slice(1)
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-muted"
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{t(item.key)}</span>
              </a>
            )
          })}
          <div className="mt-4 pt-4 border-t border-border">
            <a
              href="#booking"
              onClick={(e) => {
                e.preventDefault()
                handleNavClick("#booking")
              }}
              className="animate-booking-lure block w-full rounded-xl bg-primary px-6 py-3 text-center text-sm font-semibold text-primary-foreground outline-none ring-offset-2 transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-card"
            >
              {t("bookNow")}
            </a>
          </div>
        </div>
      </div>
    </>
  )
}
