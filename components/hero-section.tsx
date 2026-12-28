import { BookButton } from "@/components/booking/book-button"
import { PhotoPlaceholder } from "@/components/photo-placeholder"

export function HeroSection() {
  return (
    <section id="top" aria-labelledby="hero-title" tabIndex={-1} className="scroll-mt-24 outline-none">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-14 md:px-8 md:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="flex flex-col items-start gap-6">
          <p className="text-sm font-semibold text-sage">Pearl District, Portland · New Patients Welcome</p>
          <h1
            id="hero-title"
            className="font-display text-5xl leading-[1.05] font-medium tracking-tight text-balance text-ink md:text-6xl lg:text-7xl"
          >
            Unrushed dentistry. Book online in 60 seconds.
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-pretty text-muted-ink">
            Calm preventative and cosmetic care with Dr. Nadia Benali. Longer appointments, plain-English answers, and
            no phone tag to get in the chair.
          </p>
          <div className="flex flex-col items-start gap-3">
            <BookButton className="text-lg" />
            <p className="text-sm text-muted-ink">No deposit required · Instant confirmation · 60-second booking</p>
          </div>
          <p className="border-t border-border pt-5 text-sm text-muted-ink">Sample prototype · 12 years experience</p>
        </div>
        <PhotoPlaceholder
          variant="reception"
          label="Photo placeholder: Sunlit walnut & plaster reception"
          className="mx-auto w-full max-w-sm lg:max-w-md"
        />
      </div>
    </section>
  )
}
