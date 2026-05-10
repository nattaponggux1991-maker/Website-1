import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "ระบบจัดการตารางจอง — BK Luxury Pool Villa",
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-gradient-to-br from-amber-50/60 via-background to-background">
      {children}
    </main>
  )
}
