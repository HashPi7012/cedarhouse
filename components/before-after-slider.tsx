"use client"

import { useState } from "react"
import { cn } from "cn"
import { MoveHorizontal } from "lucide-react"

const TEETH = [0, 1, 2, 3, 4, 5]

function SmileIllustration({ state }: { state: "before" | "after" }) {
  const before = state === "before"
  return (
    <div className={cn("absolute inset-0 flex items-center justify-center", before ? "bg-surface-card" : "bg-alabaster")}>
      <div className="flex w-[72%] flex-col items-center">
        <div className="h-6 w-full rounded-t-full bg-sage/15" />
        <div className="-mt-3 flex w-[92%] justify-center gap-[2%]">
          {TEETH.map((i) => {
            const wide = i === 2 || i === 3
            return (
              <div
                key={i}
                className={cn(
                  "aspect-[3/5] rounded-b-[40%] border",
                  wide ? "w-[17%]" : "w-[13%]",
                  before
                    ? cn("border-line-strong/40 bg-line-strong/30", i === 2 && "rounded-br-[15%]", i === 4 && "rounded-bl-[20%]")
                    : "border-sage/10 bg-alabaster shadow-sm",
                )}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}

export function BeforeAfterSlider() {
  const [value, setValue] = useState(50)

  return (
    <figure className="flex flex-col gap-3">
      <div
        className="group relative aspect-[4/3] w-full overflow-hidden rounded-t-[12rem] rounded-b-3xl bg-surface-card focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-sage"
        style={{ "--pos": `${value}%` } as React.CSSProperties}
      >
        <div aria-hidden="true" className="absolute inset-0">
          <SmileIllustration state="after" />
          <div className="absolute inset-0" style={{ clipPath: "inset(0 calc(100% - var(--pos)) 0 0)" }}>
            <SmileIllustration state="before" />
          </div>
          <span className="absolute bottom-4 left-4 rounded-full bg-ink/80 px-3 py-1 text-xs font-semibold text-alabaster">
            Before
          </span>
          <span className="absolute right-4 bottom-4 rounded-full bg-sage px-3 py-1 text-xs font-semibold text-alabaster">
            After
          </span>
          <div className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-alabaster shadow-sm" style={{ left: "var(--pos)" }}>
            <div className="absolute top-1/2 left-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-alabaster text-sage shadow-md">
              <MoveHorizontal className="size-5" />
            </div>
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
          aria-label="Compare before and after whitening illustration"
          aria-valuetext={`${value}% before, ${100 - value}% after`}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
          style={{ touchAction: "pan-y" }}
        />
      </div>
      <figcaption className="flex flex-col gap-1 px-1 text-xs leading-relaxed text-muted-ink">
        <span>Prototype visual placeholder — replace with consented patient photography.</span>
        <span>Illustration only; results vary by patient.</span>
      </figcaption>
    </figure>
  )
}
