"use client"

import { useRef, useState } from "react"
import { Menu, Phone } from "lucide-react"
import { clinic, nav } from "@/lib/clinic-data"
import { BookButton } from "@/components/booking/book-button"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"

function scrollToHash(hash: string) {
  const el = document.getElementById(hash.slice(1))
  if (!el) return
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" })
  history.replaceState(null, "", hash)
  el.focus({ preventScroll: true })
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const pendingHash = useRef<string | null>(null)

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-alabaster/90 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-6 px-5 md:px-8">
        <a
          href="#top"
          className="flex min-h-12 items-center rounded-sm font-display text-2xl font-medium tracking-tight text-ink focus-ring"
        >
          {clinic.wordmark}
        </a>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {nav.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="flex min-h-12 items-center rounded-full px-4 text-sm font-medium text-ink transition-colors hover:bg-surface-card focus-ring"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden md:block">
          <BookButton />
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-haspopup="dialog"
          className="-mr-2 flex min-h-12 items-center gap-2 rounded-full px-3 text-sm font-semibold text-ink transition-colors hover:bg-surface-card focus-ring md:hidden"
        >
          <Menu aria-hidden="true" className="size-5" />
          Menu
        </button>
      </div>

      <Sheet
        open={menuOpen}
        onOpenChange={setMenuOpen}
        onOpenChangeComplete={(isOpen) => {
          if (!isOpen && pendingHash.current) {
            scrollToHash(pendingHash.current)
            pendingHash.current = null
          }
        }}
      >
        <SheetContent side="right" className="gap-0 bg-alabaster p-0 text-ink">
          <div className="flex flex-col gap-1 border-b border-border px-6 pt-6 pb-4">
            <SheetTitle className="font-display text-2xl font-medium text-ink">Menu</SheetTitle>
            <SheetDescription className="text-sm text-muted-ink">{clinic.name}</SheetDescription>
          </div>
          <nav aria-label="Mobile" className="flex flex-col px-3 py-3">
            {nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault()
                  pendingHash.current = item.href
                  setMenuOpen(false)
                }}
                className="flex min-h-12 items-center rounded-lg px-3 font-display text-xl text-ink transition-colors hover:bg-surface-card focus-ring"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="mt-auto border-t border-border px-6 py-5">
            <a
              href={clinic.phoneHref}
              className="inline-flex min-h-12 items-center gap-2 rounded-sm text-sm font-semibold text-sage underline decoration-sage/40 underline-offset-4 focus-ring"
            >
              <Phone aria-hidden="true" className="size-4" />
              Toothache? Call {clinic.phoneDisplay}
            </a>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  )
}
