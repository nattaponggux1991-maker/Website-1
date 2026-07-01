import { setRequestLocale } from "next-intl/server"

import { Navbar } from "@/components/navbar"
import { HeroSection } from "@/components/sections/hero"
import { RoomsSection } from "@/components/sections/rooms"
import { GallerySection } from "@/components/sections/gallery"
import { FacilitiesSection } from "@/components/sections/facilities"
import { BookingHubSection } from "@/components/sections/booking-hub-section"
import { ContactSection } from "@/components/sections/contact"
import { Footer } from "@/components/footer"
import { routing, type Locale } from "@/i18n/routing"

type Props = {
  params: Promise<{ locale: string }>
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale as Locale)

  return (
    <main className="min-h-screen">
      <Navbar />
      <HeroSection />
      <RoomsSection />
      <FacilitiesSection />
      <GallerySection />
      <BookingHubSection />
      <ContactSection />
      <Footer />
    </main>
  )
}
