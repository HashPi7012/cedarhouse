import { FileText, Hand, Headphones } from "lucide-react"
import { carePillars } from "@/lib/clinic-data"
import { PhotoPlaceholder } from "@/components/photo-placeholder"

const icons = { hand: Hand, file: FileText, headphones: Headphones }

export function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-title" tabIndex={-1} className="scroll-mt-24 outline-none">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <PhotoPlaceholder
          variant="portrait"
          label="Photo placeholder: Dr. Nadia Benali in sunlit studio"
          className="mx-auto w-full max-w-sm"
        />
        <div className="flex flex-col gap-6">
          <p className="text-sm font-semibold text-sage">About Dr. Benali</p>
          <h2 id="about-title" className="font-display text-4xl font-medium tracking-tight text-balance md:text-5xl">
            Dentistry that slows down with you.
          </h2>
          <div className="flex flex-col gap-4 text-lg leading-relaxed text-pretty text-muted-ink">
            <p>
              I opened Cedarhouse because too many people told me the same thing: they avoided the dentist not because
              of pain, but because of how rushed and judged they felt.
            </p>
            <p>
              So appointments here run longer, I explain what I see before I suggest anything, and you always get an
              estimate in writing first.
            </p>
          </div>
          <ul className="flex flex-col gap-3">
            {carePillars.map((p) => {
              const Icon = icons[p.icon]
              return (
                <li key={p.text} className="flex items-center gap-3 text-ink">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-t-full rounded-b-lg bg-surface-card text-sage">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  {p.text}
                </li>
              )
            })}
          </ul>
          <p className="border-t border-border pt-5 text-sm text-muted-ink">
            Dr. Nadia Benali, DDS · 12 years experience · Fictional prototype bio
          </p>
        </div>
      </div>
    </section>
  )
}
