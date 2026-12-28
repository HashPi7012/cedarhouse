import { CedarRings } from "@/components/cedar-rings"
import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { TreatmentGrid } from "@/components/treatment-grid"
import { FeesStrip } from "@/components/fees-strip"
import { ResultsSection } from "@/components/results-section"
import { AboutSection } from "@/components/about-section"
import { ReviewsSection } from "@/components/reviews-section"
import { FaqSection } from "@/components/faq-section"
import { Footer } from "@/components/footer"
import { MobileBookingBar } from "@/components/mobile-booking-bar"

export default function Page() {
  return (
    <>
      <div className="relative isolate overflow-clip">
        <CedarRings />
        <Header />
        <main>
          <HeroSection />
          <TreatmentGrid />
          <FeesStrip />
          <ResultsSection />
          <AboutSection />
          <ReviewsSection />
          <FaqSection />
        </main>
        <Footer />
      </div>
      <MobileBookingBar />
    </>
  )
}
