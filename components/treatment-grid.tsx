import { Clock, Sparkles } from "lucide-react"
import { treatments } from "@/lib/clinic-data"
import { BookButton } from "@/components/booking/book-button"

export function TreatmentGrid() {
  return (
    <section id="treatments" aria-labelledby="treatments-title" tabIndex={-1} className="scroll-mt-24 outline-none">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-16 md:px-8 md:py-24">
        <div className="flex max-w-2xl flex-col gap-4">
          <p className="text-sm font-semibold text-sage">Treatments</p>
          <h2 id="treatments-title" className="font-display text-4xl font-medium tracking-tight text-balance md:text-5xl">
            Clear care, upfront answers.
          </h2>
          <p className="text-lg leading-relaxed text-pretty text-muted-ink">
            Four ways to start. Every visit shows the time and an approximate cost before you book.
          </p>
        </div>

        <ul className="grid gap-4 md:grid-cols-2">
          {treatments.map((t) => (
            <li key={t.id} className="flex flex-col gap-5 rounded-2xl bg-surface-card p-6 md:p-8">
              <div className="flex flex-col gap-3">
                <h3 className="font-display text-2xl font-medium text-balance text-ink">{t.name}</h3>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-ink tabular-nums">
                  <span>
                    {t.priceLabel}
                    {t.priceNote && <span className="font-normal text-muted-ink"> {t.priceNote}</span>}
                  </span>
                  <span aria-hidden="true" className="text-muted-ink">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock aria-hidden="true" className="size-4 text-sage" />
                    {t.durationLabel}
                  </span>
                </p>
              </div>
              <p className="leading-relaxed text-pretty text-muted-ink">{t.description}</p>
              <p className="inline-flex items-center gap-2 text-sm font-medium text-sage">
                <Sparkles aria-hidden="true" className="size-4" />
                {t.comfort}
              </p>
              <div className="mt-auto border-t border-border pt-2">
                <BookButton variant="text" treatmentId={t.id}>
                  Select & book this visit<span className="sr-only">: {t.name}</span>
                </BookButton>
              </div>
            </li>
          ))}
        </ul>

        <div className="flex flex-col items-center gap-3 text-center">
          <BookButton />
          <p className="text-sm text-muted-ink">Prices are approximate sample prototype estimates in USD.</p>
        </div>
      </div>
    </section>
  )
}
