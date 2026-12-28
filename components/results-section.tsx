import { BookButton } from "@/components/booking/book-button"
import { BeforeAfterSlider } from "@/components/before-after-slider"

export function ResultsSection() {
  return (
    <section id="results" aria-labelledby="results-title" tabIndex={-1} className="scroll-mt-24 outline-none">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-2 lg:gap-16">
        <BeforeAfterSlider />
        <div className="flex flex-col items-start gap-5">
          <p className="text-sm font-semibold text-sage">Results</p>
          <h2 id="results-title" className="font-display text-4xl font-medium tracking-tight text-balance md:text-5xl">
            Brighter, not bleached.
          </h2>
          <p className="text-lg leading-relaxed text-pretty text-muted-ink">
            Drag the slider to compare. We aim for a natural shade that still looks like you, using a low-sensitivity
            formula and conservative bonding only where edges have worn.
          </p>
          <ul className="flex flex-col gap-2 text-muted-ink">
            <li>
              <span className="font-semibold text-ink">Before:</span> mild surface staining & slight edge wear
            </li>
            <li>
              <span className="font-semibold text-ink">After:</span> subtle brightening & conservative edge bonding
            </li>
          </ul>
          <BookButton className="mt-2" treatmentId="cosmetic" />
        </div>
      </div>
    </section>
  )
}
