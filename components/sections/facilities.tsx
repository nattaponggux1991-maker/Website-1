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

const facilities = [
  {
    icon: Waves,
    name: "Private Pool",
    nameTh: "สระว่ายน้ำส่วนตัว",
    description: "สระว่ายน้ำพร้อมระบบน้ำเกลือ",
  },
  {
    icon: Sparkles,
    name: "Jacuzzi",
    nameTh: "จากุซซี่",
    description: "จากุซซี่บนชั้น 3 พร้อมวิว",
  },
  {
    icon: Wifi,
    name: "Free WiFi",
    nameTh: "WiFi ฟรี",
    description: "อินเทอร์เน็ตความเร็วสูง",
  },
  {
    icon: Car,
    name: "Free Parking",
    nameTh: "ที่จอดรถฟรี",
    description: "ที่จอดรถกว้างขวาง",
  },
  {
    icon: Utensils,
    name: "Full Kitchen",
    nameTh: "ห้องครัวครบครัน",
    description: "อุปกรณ์ทำอาหารครบ",
  },
  {
    icon: Tv,
    name: "Smart TV",
    nameTh: "สมาร์ททีวี",
    description: "ทีวีจอใหญ่พร้อม Netflix",
  },
  {
    icon: Wind,
    name: "Air Conditioning",
    nameTh: "เครื่องปรับอากาศ",
    description: "แอร์ทุกห้องนอน",
  },
  {
    icon: Fan,
    name: "Hair Dryer & Flat Iron",
    nameTh: "ไดร์เป่าผมและที่หนีบผม",
    description: "จัดผมครบ พร้อมใช้ก่อนออกจากห้อง",
  },
  {
    icon: Shirt,
    name: "Washer & Dryer",
    nameTh: "เครื่องซักผ้า",
    description: "เครื่องซักและอบผ้า",
  },
  {
    icon: ShieldCheck,
    name: "24/7 Security",
    nameTh: "รักษาความปลอดภัย",
    description: "กล้องวงจรปิดและรปภ.",
  },
  {
    icon: Trees,
    name: "Garden",
    nameTh: "สวน",
    description: "สวนร่มรื่นรอบบ้าน",
  },
  {
    icon: Dumbbell,
    name: "Outdoor Space",
    nameTh: "พื้นที่กลางแจ้ง",
    description: "พื้นที่พักผ่อนกลางแจ้ง",
  },
]

export function FacilitiesSection() {
  return (
    <section id="facilities" className="py-20 md:py-32 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium mb-4">
            สิ่งอำนวยความสะดวก · Facilities
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
            สิ่งอำนวยความสะดวก
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            ครบครันทุกความต้องการ · Everything you need for a perfect stay
          </p>
        </div>

        {/* Facilities Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {facilities.map((facility) => {
            const Icon = facility.icon
            return (
              <div
                key={facility.name}
                className="group flex h-full min-h-[10.5rem] flex-col items-center justify-center rounded-2xl border border-border bg-card p-6 text-center transition-all duration-300 hover:border-primary/30 hover:shadow-lg md:min-h-[11rem]"
              >
                <div className="mb-3 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 transition-all duration-300 group-hover:scale-110 group-hover:bg-primary">
                  <Icon className="h-6 w-6 text-primary transition-colors group-hover:text-primary-foreground" />
                </div>
                <h3 className="mb-1 font-semibold text-foreground">{facility.name}</h3>
                <p className="mb-1.5 text-sm text-muted-foreground">{facility.nameTh}</p>
                <p className="max-w-[14rem] text-xs leading-relaxed text-muted-foreground/80">
                  {facility.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
