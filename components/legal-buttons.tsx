"use client"

import { toast } from "sonner"

export function LegalButtons() {
  return (
    <div className="flex gap-4">
      {["Privacy", "Accessibility"].map((label) => (
        <button
          key={label}
          type="button"
          onClick={() => toast("Placeholder legal page in prototype")}
          className="min-h-12 rounded-sm text-sm underline decoration-alabaster/50 underline-offset-4 hover:decoration-alabaster focus-ring-inverse"
        >
          {label}
        </button>
      ))}
    </div>
  )
}
