import { BookButton } from "@/components/booking/book-button"

export function MobileBookingBar() {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 flex flex-col gap-1.5 border-t border-border bg-alabaster/95 px-4 pt-3 backdrop-blur-md md:hidden"
      style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
      <BookButton className="w-full" />
      <p className="text-center text-xs text-muted-ink">No deposit required · Instant confirmation</p>
    </div>
  )
}
