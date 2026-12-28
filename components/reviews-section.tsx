import { reviews } from "@/lib/clinic-data"
import { Badge } from "@/components/ui/badge"

export function ReviewsSection() {
  return (
    <section
      id="reviews"
      aria-labelledby="reviews-title"
      tabIndex={-1}
      className="scroll-mt-24 border-t border-border outline-none"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-16 md:px-8 md:py-24">
        <h2 id="reviews-title" className="font-display text-4xl font-medium tracking-tight text-balance md:text-5xl">
          What an unhurried visit feels like.
        </h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {reviews.map((r) => (
            <li key={r.name} className="flex flex-col gap-6 rounded-2xl bg-surface-card p-6 md:p-7">
              <Badge variant="outline" className="h-7 border-line-strong px-3 text-xs text-muted-ink">
                Prototype Sample Review
              </Badge>
              <blockquote className="font-display text-xl leading-snug text-pretty text-ink">
                {"\u201C"}
                {r.quote}
                {"\u201D"}
              </blockquote>
              <p className="mt-auto text-sm text-muted-ink">
                <span className="font-semibold text-ink">{r.name}</span> · {r.visitType}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
