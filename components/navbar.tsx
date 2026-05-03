"use client"

import { useState, useEffect } from "react"
import { Menu, X, Home, Bed, Image, MapPin, Phone, CalendarDays } from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "#home", label: "หน้าแรก", labelEn: "Home", icon: Home },
  { href: "#rooms", label: "ห้องพัก", labelEn: "Rooms", icon: Bed },
  { href: "#facilities", label: "สิ่งอำนวยความสะดวก", labelEn: "Facilities", icon: MapPin },
  { href: "#gallery", label: "แกลเลอรี่", labelEn: "Gallery", icon: Image },
  {
    href: "#booking",
    label: "จองที่พัก",
    labelEn: "Book",
    icon: CalendarDays,
  },
  { href: "#contact", label: "ติดต่อเรา", labelEn: "Contact", icon: Phone },
]

/** DOM order = บนหน้าเรียงจากบนลงล่าง */
const SECTION_IDS = navItems.map((item) => item.href.slice(1))

/** ไม่มี nav ใน DOM (เช็ก SSR-safe) — ความโดยประมาณใต้ขอบบน */
const ACTIVE_FALLBACK_PROBE_Y = 118

/** ระยะใต้ขอบล่างแถบนำทาง = เส้นอ้างอิงว่า “กำลังดูอยู่ใน section ไหน” */
const NAV_PROBE_OFFSET_PX = 28

function activeSectionFromViewport(): string {
  if (typeof window === "undefined") return SECTION_IDS[0]

  let probeY = ACTIVE_FALLBACK_PROBE_Y
  const navEl = document.getElementById("site-navbar")
  if (navEl != null) {
    probeY = navEl.getBoundingClientRect().bottom + NAV_PROBE_OFFSET_PX
  }

  /**
   * หา section แรก (ตามลำดับหน้า) ที่เส้น probeY (แนวนอนใน viewport)
   * อยู่ภายในความสูงบล็อก [top, bottom) — เลื่อนขึ้นจากล่างเข้าหากลางแกลเลอรี่
   * แล้วยังไม่ “ข้าม” เป็น facilities เพียงเพราะหัว #gallery ยังอยู่ใต้เส้นด้านบน
   */
  for (const id of SECTION_IDS) {
    const el = document.getElementById(id)
    if (!el) continue
    const { top: t, bottom: b } = el.getBoundingClientRect()
    if (probeY >= t && probeY < b) {
      return id
    }
  }

  /** ช่องว่างระหว่างบล็อก / sub-pixel — fallback ว่าเป็น section ล่างสุดที่หัวบล็อกผ่านเส้นแล้ว */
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

    requestAnimationFrame(() =>
      setActiveSection(activeSectionFromViewport())
    )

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
      window.setTimeout(
        () => setActiveSection(activeSectionFromViewport()),
        560
      )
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
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault()
                handleNavClick("#home")
              }}
              className="flex items-center gap-3 group"
            >
              <div className="w-10 h-10 md:w-12 md:h-12 bg-primary rounded-xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                <span className="text-primary-foreground font-bold text-lg md:text-xl">BK</span>
              </div>
              <div className="hidden sm:block">
                <p className={cn(
                  "font-semibold text-sm md:text-base transition-colors",
                  isScrolled ? "text-foreground" : "text-card"
                )}>
                  BK Luxury
                </p>
                <p className={cn(
                  "text-xs transition-colors",
                  isScrolled ? "text-muted-foreground" : "text-card/80"
                )}>
                  Pool Villa Pattaya
                </p>
              </div>
            </a>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => (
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
                  {item.label}
                </a>
              ))}
            </div>

            {/* CTA Button */}
            <div className="hidden md:block">
              <a
                href="#booking"
                onClick={(e) => {
                  e.preventDefault()
                  handleNavClick("#booking")
                }}
                className="animate-booking-lure relative rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg outline-none ring-offset-2 transition-colors hover:bg-accent hover:shadow-xl focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-background md:shadow-lg"
              >
                จองเลย
              </a>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={cn(
                "lg:hidden p-2 rounded-xl transition-colors",
                isScrolled
                  ? "text-foreground hover:bg-muted"
                  : "text-card hover:bg-card/20"
              )}
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div
        className={cn(
          "fixed inset-0 z-40 lg:hidden transition-all duration-300",
          isMobileMenuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        )}
      >
        <div
          className="absolute inset-0 bg-foreground/50 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
        <div
          className={cn(
            "absolute top-16 right-4 left-4 bg-card rounded-2xl shadow-2xl p-4 transition-all duration-300",
            isMobileMenuOpen
              ? "translate-y-0 opacity-100"
              : "-translate-y-4 opacity-0"
          )}
        >
          {navItems.map((item) => {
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
                <span className="font-medium">{item.label}</span>
                <span className="text-sm opacity-60 ml-auto">{item.labelEn}</span>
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
              จองเลย · Book Now
            </a>
          </div>
        </div>
      </div>
    </>
  )
}
