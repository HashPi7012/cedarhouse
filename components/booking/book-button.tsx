"use client"

import { cn } from "cn"
import { ArrowRight } from "lucide-react"
import type { TreatmentId } from "@/lib/clinic-data"
import { useBooking } from "@/components/booking/booking-provider"

export const solidCtaClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-terracotta px-7 text-base font-semibold text-alabaster transition-colors duration-200 hover:bg-terracotta-hover active:bg-terracotta-hover disabled:pointer-events-none disabled:opacity-60 focus-ring"

type BookButtonProps = {
  variant?: "solid" | "text"
  treatmentId?: TreatmentId
  className?: string
  children?: React.ReactNode
}

export function BookButton({ variant = "solid", treatmentId, className, children }: BookButtonProps) {
  const { openBooking } = useBooking()

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={(e) => openBooking(treatmentId, e.currentTarget)}
      className={cn(
        variant === "solid"
          ? solidCtaClass
          : "group inline-flex min-h-12 items-center gap-2 py-3 text-base font-semibold text-sage underline decoration-sage/40 underline-offset-4 transition-colors hover:decoration-sage focus-ring rounded-sm",
        className,
      )}
    >
      {children ?? "Book Appointment"}
      {variant === "text" && (
        <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
      )}
    </button>
  )
}
