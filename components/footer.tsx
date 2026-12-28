import { Phone } from "lucide-react"
import { clinic, hoursDisplay, nav } from "@/lib/clinic-data"
import { BookButton } from "@/components/booking/book-button"
import { LegalButtons } from "@/components/legal-buttons"

export function Footer() {
  return (
    <footer>
      <section aria-labelledby="cta-title" className="border-t border-border">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 px-5 py-20 text-center md:px-8 md:py-28">
          <h2 id="cta-title" className="font-display text-4xl font-medium tracking-tight text-balance md:text-6xl">
            Ready for an unhurried visit?
          </h2>
          <p className="text-muted-ink">New patient exams open · No deposit required · Instant confirmation</p>
          <BookButton className="mt-2 text-lg" />
        </div>
      </section>

      <div className="bg-sage text-alabaster">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-14 pb-32 md:grid-cols-3 md:px-8 md:pb-12">
          <div className="flex flex-col gap-4">
            <p className="font-display text-2xl font-medium">{clinic.wordmark}</p>
            <table className="text-sm tabular-nums">
              <caption className="sr-only">Opening hours</caption>
              <tbody>
                {hoursDisplay.map((h) => (
                  <tr key={h.days}>
                    <th scope="row" className="py-1 pr-4 text-left font-normal text-alabaster/75">
                      {h.days}
                    </th>
                    <td className="py-1">{h.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <nav aria-label="Footer" className="flex flex-col items-start gap-1">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="flex min-h-11 items-center rounded-sm text-sm text-alabaster/90 hover:text-alabaster focus-ring-inverse"
              >
                {item.label}
              </a>
            ))}
            <a
              href={clinic.phoneHref}
              className="mt-2 inline-flex min-h-12 items-center gap-2 rounded-sm text-sm font-semibold underline decoration-alabaster/50 underline-offset-4 hover:decoration-alabaster focus-ring-inverse"
            >
              <Phone aria-hidden="true" className="size-4" />
              Toothache? Call {clinic.phoneDisplay}
            </a>
          </nav>

          <div className="flex flex-col items-start gap-3 text-sm">
            <address className="leading-relaxed not-italic">
              {clinic.addressLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
            <LegalButtons />
          </div>
        </div>
        <div className="border-t border-alabaster/15">
          <p className="mx-auto max-w-6xl px-5 py-5 pb-28 text-xs leading-relaxed text-alabaster/75 md:px-8 md:pb-5">
            {clinic.copyright}
          </p>
        </div>
      </div>
    </footer>
  )
}
