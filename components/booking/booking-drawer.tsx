"use client"

import { useEffect, useId, useRef, useSyncExternalStore } from "react"
import { cn } from "cn"
import { ArrowLeft, Loader2, X } from "lucide-react"
import { useBooking } from "@/components/booking/booking-provider"
import { solidCtaClass } from "@/components/booking/book-button"
import {
  DetailsStep,
  ScheduleStep,
  TreatmentStep,
  detailFieldId,
  detailFieldOrder,
} from "@/components/booking/booking-steps"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"

const stepCopy = {
  1: { title: "What brings you in?", description: "Choose a visit type. Prices are approximate." },
  2: { title: "Pick a day & time", description: "Open times for the next five clinic days." },
  3: { title: "Your details", description: "Just enough to send your confirmation." },
  confirmed: { title: "You're booked in", description: "A demo confirmation for this prototype." },
} as const

function subscribeSmall(cb: () => void) {
  const mq = window.matchMedia("(max-width: 639px)")
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}

function useIsSmallScreen() {
  return useSyncExternalStore(
    subscribeSmall,
    () => window.matchMedia("(max-width: 639px)").matches,
    () => false,
  )
}

function StepIndicator({ step }: { step: 1 | 2 | 3 }) {
  return (
    <div className="flex items-center gap-3">
      <ol className="flex items-end gap-1.5" aria-label="Booking progress">
        {[1, 2, 3].map((n) => (
          <li
            key={n}
            aria-current={n === step ? "step" : undefined}
            className={cn(
              "h-4 w-7 rounded-t-full transition-colors duration-200",
              n <= step ? "bg-sage" : "bg-sage/15",
            )}
          >
            <span className="sr-only">
              Step {n}
              {n < step ? ", completed" : n === step ? ", current" : ""}
            </span>
          </li>
        ))}
      </ol>
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-ink tabular-nums" aria-hidden="true">
        Step {step} of 3
      </p>
    </div>
  )
}

export function BookingDrawer() {
  const booking = useBooking()
  const { open, step, draft, submitting, confirmation, closeBooking, handleClosed, back, goToStep, submit, finish } =
    booking
  const isSmall = useIsSmallScreen()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const formId = useId()
  const copy = stepCopy[step]

  useEffect(() => {
    if (!open) return
    bodyRef.current?.scrollTo({ top: 0 })
    const frame = requestAnimationFrame(() => titleRef.current?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(frame)
  }, [step, open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const found = submit()
    const firstInvalid = detailFieldOrder.find((f) => found[f])
    if (firstInvalid) document.getElementById(detailFieldId(formId, firstInvalid))?.focus()
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) closeBooking()
      }}
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen) handleClosed()
      }}
    >
      <SheetContent
        side={isSmall ? "bottom" : "right"}
        showCloseButton={false}
        initialFocus={titleRef}
        finalFocus={booking.triggerRef}
        className={cn(
          "gap-0 bg-alabaster p-0 text-ink",
          isSmall ? "max-h-[92svh] rounded-t-2xl" : "data-[side=right]:w-full data-[side=right]:sm:max-w-lg",
        )}
      >
        <header className="flex flex-col gap-4 border-b border-border px-5 pt-5 pb-4 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            {step === "confirmed" ? (
              <p className="text-xs font-semibold uppercase tracking-wider text-sage">Confirmed</p>
            ) : (
              <StepIndicator step={step} />
            )}
            <SheetClose
              className="-mr-2 flex size-12 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface-card focus-ring"
              aria-label="Close booking"
            >
              <X aria-hidden="true" className="size-5" />
            </SheetClose>
          </div>
          <div className="flex flex-col gap-1">
            <SheetTitle
              ref={titleRef}
              tabIndex={-1}
              className="font-display text-2xl font-medium text-balance text-ink outline-none"
            >
              {copy.title}
            </SheetTitle>
            <SheetDescription className="text-sm leading-relaxed text-muted-ink">{copy.description}</SheetDescription>
          </div>
        </header>

        <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {step === 1 && <TreatmentStep />}
          {step === 2 && <ScheduleStep />}
          {step === 3 && <DetailsStep formId={formId} onSubmit={handleSubmit} />}
          {step === "confirmed" && confirmation && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col items-center gap-2 rounded-t-full rounded-b-2xl bg-surface-card px-6 pt-14 pb-8 text-center">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-ink">Confirmation code</p>
                <p className="font-display text-4xl font-medium text-sage tabular-nums">{confirmation.code}</p>
              </div>
              <dl className="flex flex-col gap-3">
                {[
                  ["Name", confirmation.name],
                  ["Visit", confirmation.treatment],
                  ["Date", confirmation.date],
                  ["Time", `${confirmation.time} Pacific`],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 border-b border-border pb-3 last:border-b-0">
                    <dt className="text-sm text-muted-ink">{label}</dt>
                    <dd className="text-right text-sm font-medium text-ink tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="rounded-lg bg-surface-card px-4 py-3 text-sm leading-relaxed text-muted-ink">
                Demo confirmation only — no card charged, no real appointment created.
              </p>
            </div>
          )}
        </div>

        <footer
          className="flex items-center gap-3 border-t border-border px-5 pt-4 sm:px-6"
          style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
        >
          {(step === 2 || step === 3) && (
            <button
              type="button"
              onClick={back}
              disabled={submitting}
              className="inline-flex min-h-12 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-ink transition-colors hover:bg-surface-card focus-ring disabled:opacity-60"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Back
            </button>
          )}

          {step === 1 && (
            <button
              type="button"
              onClick={() => goToStep(2)}
              disabled={!draft.treatmentId}
              className="ml-auto inline-flex min-h-12 items-center rounded-full border-2 border-sage px-6 text-sm font-semibold text-sage transition-colors hover:bg-sage hover:text-alabaster focus-ring disabled:border-border disabled:text-muted-ink disabled:hover:bg-transparent"
            >
              Continue
            </button>
          )}
          {step === 2 && (
            <button
              type="button"
              onClick={() => goToStep(3)}
              disabled={draft.timeMin === null}
              className="ml-auto inline-flex min-h-12 items-center rounded-full border-2 border-sage px-6 text-sm font-semibold text-sage transition-colors hover:bg-sage hover:text-alabaster focus-ring disabled:border-border disabled:text-muted-ink disabled:hover:bg-transparent"
            >
              Continue
            </button>
          )}
          {step === 3 && (
            <button
              type="submit"
              form={formId}
              disabled={submitting}
              aria-busy={submitting}
              className={cn(solidCtaClass, "flex-1")}
            >
              {submitting && <Loader2 aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />}
              {submitting ? "Confirming…" : "Confirm Appointment"}
            </button>
          )}
          {step === "confirmed" && (
            <button
              type="button"
              onClick={finish}
              className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full border-2 border-sage px-6 text-base font-semibold text-sage transition-colors hover:bg-sage hover:text-alabaster focus-ring"
            >
              Done
            </button>
          )}
        </footer>
      </SheetContent>
    </Sheet>
  )
}
