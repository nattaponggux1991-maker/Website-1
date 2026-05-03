"use client"

import { Heart } from "lucide-react"

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-foreground text-card border-t border-card/10">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">BK</span>
            </div>
            <div>
              <p className="font-semibold">BK Luxury</p>
              <p className="text-xs text-card/60">Pool Villa Pattaya</p>
            </div>
          </div>

          {/* Copyright */}
          <p className="text-sm text-card/60 flex items-center gap-1">
            © {currentYear} BK Luxury Pool Villa Pattaya
            <Heart className="w-4 h-4 text-primary fill-primary" />
          </p>
        </div>
      </div>
    </footer>
  )
}
