"use client"

import { ChevronDown, Bed, Bath, Users, Star } from "lucide-react"

const stats = [
  { icon: Bed, value: "4", label: "ห้องนอน", labelEn: "Bedrooms" },
  { icon: Bath, value: "6", label: "ห้องน้ำในตัว", labelEn: "En-suite" },
  { icon: Users, value: "16", label: "รองรับสูงสุด", labelEn: "Max Guests" },
  { icon: Star, value: "7", label: "เตียง", labelEn: "Beds" },
]

export function HeroSection() {
  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-foreground via-foreground/95 to-foreground/90">
        <div className="absolute inset-0 bg-[url('https://img2.pic.in.th/LINE_ALBUM_final-pic_260502_11.jpg')] bg-cover bg-center opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground via-transparent to-transparent" />
      </div>

      {/* Decorative Elements */}
      <div className="absolute top-20 right-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-10 w-96 h-96 bg-accent/20 rounded-full blur-3xl" />

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/20 backdrop-blur-sm rounded-full text-primary mb-8 border border-primary/30">
            <Star className="w-4 h-4 fill-primary" />
            <span className="text-sm font-medium">BK Luxury Pool Villa Pattaya</span>
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-card mb-6 leading-tight">
            <span className="block">เจ้าของบ้านขายเอง</span>
            <span className="block text-primary mt-2">ราคาดีที่สุดในโครงการ</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-xl text-card/80 mb-4 max-w-2xl mx-auto leading-relaxed">
            พูลวิลล่าหรู 4 ห้องนอน พร้อมสระว่ายน้ำส่วนตัว
          </p>
          <p className="text-base md:text-lg text-card/60 mb-12 max-w-2xl mx-auto">
            Luxury 4 Bedroom Pool Villa with Private Pool
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <a
              href="#rooms"
              onClick={(e) => {
                e.preventDefault()
                document.querySelector("#rooms")?.scrollIntoView({ behavior: "smooth" })
              }}
              className="px-8 py-4 bg-primary text-primary-foreground rounded-full font-semibold text-lg hover:bg-accent transition-all shadow-lg hover:shadow-xl hover:scale-105"
            >
              สำรวจห้องพัก
            </a>
            <a
              href="#booking"
              onClick={(e) => {
                e.preventDefault()
                document.querySelector("#booking")?.scrollIntoView({ behavior: "smooth" })
              }}
              className="px-8 py-4 bg-card/10 backdrop-blur-sm text-card border border-card/30 rounded-full font-semibold text-lg hover:bg-card/20 transition-all"
            >
              เช็ควันว่าง · จอง
            </a>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 max-w-3xl mx-auto">
            {stats.map((stat) => {
              const Icon = stat.icon
              return (
                <div
                  key={stat.label}
                  className="bg-card/10 backdrop-blur-sm rounded-2xl p-4 md:p-6 border border-card/20 hover:bg-card/20 transition-colors"
                >
                  <Icon className="w-6 h-6 text-primary mx-auto mb-2" />
                  <p className="text-3xl md:text-4xl font-bold text-card mb-1">{stat.value}</p>
                  <p className="text-sm text-card/80">{stat.label}</p>
                  <p className="text-xs text-card/60">{stat.labelEn}</p>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <a
          href="#rooms"
          onClick={(e) => {
            e.preventDefault()
            document.querySelector("#rooms")?.scrollIntoView({ behavior: "smooth" })
          }}
          className="flex flex-col items-center gap-2 text-card/60 hover:text-card transition-colors"
        >
          <span className="text-sm">เลื่อนลง</span>
          <ChevronDown className="w-6 h-6" />
        </a>
      </div>
    </section>
  )
}
