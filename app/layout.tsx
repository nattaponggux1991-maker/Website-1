import type { Metadata } from 'next'
import { Kanit } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const kanit = Kanit({
  subsets: ["latin", "thai"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-kanit",
})

export const metadata: Metadata = {
  title: 'BK Luxury Pool Villa | 4 Bedrooms 6 Bathrooms',
  description: 'พูลวิลล่าหรู 4 ห้องนอน พร้อมสระว่ายน้ำส่วนตัว รองรับ 16 ท่าน | Luxury 4 Bedrooms Pool Villa with private pool for up to 16 guests',
  keywords: ['pool villa', 'พูลวิลล่า', 'ที่พัก', 'vacation rental', '5 bedroom'],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="th" className="scroll-smooth bg-background">
      <body className={`${kanit.variable} font-sans antialiased`}>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
