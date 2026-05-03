import { Navbar } from "@/components/navbar"
import { HeroSection } from "@/components/sections/hero"
import { RoomsSection } from "@/components/sections/rooms"
import { GallerySection } from "@/components/sections/gallery"
import { FacilitiesSection } from "@/components/sections/facilities"
import { BookingHubSection } from "@/components/sections/booking-hub-section"
import { ContactSection } from "@/components/sections/contact"
import { Footer } from "@/components/footer"

export default function HomePage() {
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
