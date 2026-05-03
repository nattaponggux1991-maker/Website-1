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
  title: 'BK Luxury Pool Villa Pattaya | สระน้ำแร่ส่วนตัว 4 ห้องนอน',
  description:
    'พูลวิลล่า 4 ห้องนอน พัทยา สระว่ายน้ำระบบน้ำแร่ส่วนตัว รองรับถึง 16 ท่าน | Mineral-water private pool villa, Pattaya.',
  keywords: [
    'pool villa',
    'พูลวิลล่า',
    'พูลวิลล่าพัทยา',
    'สระน้ำแร่',
    'mineral pool',
    'ที่พัก',
    'vacation rental',
    '4 bedroom',
  ],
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
