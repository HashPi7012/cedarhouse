import { CreditCard, FileText, ShieldCheck } from "lucide-react"
import { feePrinciples, insuranceLabels, insuranceNote } from "@/lib/clinic-data"
import { Badge } from "@/components/ui/badge"

const icons = { file: FileText, shield: ShieldCheck, card: CreditCard }

export function FeesStrip() {
  return (
    <section
      id="fees"
      aria-labelledby="fees-title"
      tabIndex={-1}
      className="scroll-mt-24 border-y border-border bg-surface-card outline-none"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-14 md:px-8 md:py-20">
        <h2 id="fees-title" className="font-display text-3xl font-medium tracking-tight text-balance md:text-4xl">
          Fees you can see coming.
        </h2>
        <ul className="grid gap-8 md:grid-cols-3">
          {feePrinciples.map((p) => {
            const Icon = icons[p.icon]
            return (
              <li key={p.title} className="flex flex-col gap-3">
                <Icon aria-hidden="true" className="size-5 text-sage" />
                <h3 className="font-semibold text-ink">{p.title}</h3>
                <p className="leading-relaxed text-pretty text-muted-ink">{p.body}</p>
              </li>
            )
          })}
        </ul>
        <div className="flex flex-col gap-3 border-t border-border pt-6 md:flex-row md:items-center md:gap-6">
          <p className="text-sm font-semibold text-ink">We work with</p>
          <ul className="flex flex-wrap gap-2">
            {insuranceLabels.map((label) => (
              <li key={label}>
                <Badge variant="outline" className="h-8 border-line-strong bg-alabaster px-3 text-sm font-medium text-ink">
                  {label}
                </Badge>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted-ink md:ml-auto">{insuranceNote}</p>
        </div>
      </div>
    </section>
  )
}
