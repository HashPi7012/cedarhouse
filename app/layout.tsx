import type { Metadata, Viewport } from "next"
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google"
import { BookingProvider } from "@/components/booking/booking-provider"
import { BookingDrawer } from "@/components/booking/booking-drawer"
import { Toaster } from "@/components/ui/sonner"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Cedarhouse Dental — Unhurried dentistry in Pearl District, Portland",
  description:
    "Calm preventative and cosmetic dentistry with Dr. Nadia Benali in Portland's Pearl District. Book online in about a minute, no deposit required.",
  openGraph: {
    title: "Cedarhouse Dental — Unhurried dentistry in Pearl District, Portland",
    description: "Calm preventative and cosmetic dentistry with Dr. Nadia Benali. Book online in about a minute.",
    type: "website",
  },
  icons: { icon: "/icon.svg" },
}

export const viewport: Viewport = {
  themeColor: "#F7F5F0",
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${jakarta.variable} bg-alabaster`}>
      <body className="bg-alabaster font-sans text-ink antialiased">
        <BookingProvider>
          {children}
          <BookingDrawer />
        </BookingProvider>
        <Toaster position="top-center" />
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  )
}
