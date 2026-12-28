import { faqs } from "@/lib/clinic-data"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

export function FaqSection() {
  return (
    <section id="faq" aria-labelledby="faq-title" tabIndex={-1} className="scroll-mt-24 outline-none">
      <div className="mx-auto flex max-w-3xl flex-col gap-8 px-5 py-16 md:px-8 md:py-24">
        <h2 id="faq-title" className="font-display text-4xl font-medium tracking-tight text-balance md:text-5xl">
          Questions, answered plainly.
        </h2>
        <Accordion className="border-t border-border">
          {faqs.map((f) => (
            <AccordionItem key={f.q} value={f.q} className="border-b border-border">
              <AccordionTrigger className="min-h-14 items-center py-4 font-display text-lg font-medium text-ink hover:no-underline focus-visible:ring-sage/50 md:text-xl">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-base leading-relaxed text-pretty text-muted-ink">
                <p>{f.a}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
