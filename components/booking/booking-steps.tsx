"use client"

import { useId } from "react"
import { cn } from "cn"
import { Check, Clock } from "lucide-react"
import { treatments, getTreatment } from "@/lib/clinic-data"
import { COMFORT_NOTE_MAX, formatDayLong, formatMin, getSlotsForDay, type DetailField } from "@/lib/booking"
import { useBooking } from "@/components/booking/booking-provider"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

/** Arrow keys move focus between options; Enter/Space selects, so browsing never triggers auto-advance. */
function handleRovingKeys(e: React.KeyboardEvent<HTMLElement>) {
  const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"]
  if (!keys.includes(e.key)) return
  const items = Array.from(
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)'),
  )
  if (items.length === 0) return
  e.preventDefault()
  const current = items.indexOf(document.activeElement as HTMLButtonElement)
  let next = current
  if (e.key === "Home") next = 0
  else if (e.key === "End") next = items.length - 1
  else if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (current + 1) % items.length
  else next = (current - 1 + items.length) % items.length
  items[next]?.focus()
}

export function TreatmentStep() {
  const { draft, setTreatment } = useBooking()
  const tabStop = draft.treatmentId ?? treatments[0].id

  return (
    <div role="radiogroup" aria-label="Visit type" onKeyDown={handleRovingKeys} className="flex flex-col gap-3">
      {treatments.map((t) => {
        const selected = draft.treatmentId === t.id
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={t.id === tabStop ? 0 : -1}
            onClick={() => setTreatment(t.id)}
            className={cn(
              "flex min-h-12 w-full flex-col gap-2 rounded-xl border-2 p-4 text-left transition-colors duration-200 focus-ring",
              selected ? "border-sage bg-surface-card" : "border-border bg-alabaster hover:border-line-strong",
            )}
          >
            <span className="flex items-start justify-between gap-3">
              <span className="font-display text-lg leading-snug text-ink">{t.name}</span>
              <span
                aria-hidden="true"
                className={cn(
                  "mt-1 flex size-5 shrink-0 items-center justify-center rounded-full border-2",
                  selected ? "border-sage bg-sage text-alabaster" : "border-line-strong",
                )}
              >
                {selected && <Check className="size-3" strokeWidth={3} />}
              </span>
            </span>
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-ink tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Clock aria-hidden="true" className="size-3.5" />
                {t.durationLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {t.priceLabel}
                {t.priceNote ? ` ${t.priceNote}` : ""}
              </span>
            </span>
            <span className="text-sm text-sage">{t.comfort}</span>
          </button>
        )
      })}
    </div>
  )
}

export function ScheduleStep() {
  const { draft, days, setDay, setTime, timeClearedNote } = useBooking()
  const dayLabelId = useId()
  const timeLabelId = useId()
  const groups = draft.dayIso && draft.treatmentId ? getSlotsForDay(draft.dayIso, draft.treatmentId) : []
  const allSlots = groups.flatMap((g) => g.slots)
  const availableCount = allSlots.filter((s) => !s.unavailable).length
  const timeTabStop =
    draft.timeMin !== null && allSlots.some((s) => s.startMin === draft.timeMin && !s.unavailable)
      ? draft.timeMin
      : allSlots.find((s) => !s.unavailable)?.startMin
  const dayTabStop = draft.dayIso ?? days[0]?.iso

  return (
    <div className="flex flex-col gap-6">
      {timeClearedNote && (
        <p role="status" className="rounded-lg bg-surface-card px-4 py-3 text-sm leading-relaxed text-ink">
          {timeClearedNote}
        </p>
      )}

      <div className="flex flex-col gap-3">
        <p id={dayLabelId} className="text-sm font-semibold text-ink">
          Day
        </p>
        <div
          role="radiogroup"
          aria-labelledby={dayLabelId}
          onKeyDown={handleRovingKeys}
          className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
        >
          {days.map((d) => {
            const selected = draft.dayIso === d.iso
            return (
              <button
                key={d.iso}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={`${d.weekdayLong}, ${d.month} ${d.day}`}
                tabIndex={d.iso === dayTabStop ? 0 : -1}
                onClick={() => setDay(d.iso)}
                className={cn(
                  "flex min-h-16 min-w-16 shrink-0 flex-col items-center justify-center rounded-t-full rounded-b-xl border-2 px-3 pt-3 pb-2 transition-colors duration-200 tabular-nums focus-ring",
                  selected
                    ? "border-sage bg-sage text-alabaster"
                    : "border-border bg-alabaster text-ink hover:border-line-strong",
                )}
              >
                <span className={cn("text-xs font-medium", selected ? "text-alabaster" : "text-muted-ink")}>
                  {d.weekday}
                </span>
                <span className="font-display text-xl leading-tight">{d.day}</span>
                <span className={cn("text-xs", selected ? "text-alabaster" : "text-muted-ink")}>{d.month}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <p id={timeLabelId} className="text-sm font-semibold text-ink">
          Time <span className="font-normal text-muted-ink">· Pacific Time</span>
        </p>
        {!draft.dayIso ? (
          <p className="rounded-lg border border-dashed border-line-strong px-4 py-6 text-center text-sm text-muted-ink">
            Choose a day to see open times.
          </p>
        ) : availableCount === 0 ? (
          <p className="rounded-lg border border-dashed border-line-strong px-4 py-6 text-center text-sm text-muted-ink">
            No open times left this day. Try another day above.
          </p>
        ) : (
          <div
            role="radiogroup"
            aria-labelledby={timeLabelId}
            onKeyDown={handleRovingKeys}
            className="flex flex-col gap-5"
          >
            {groups.map((g) => (
              <div key={g.name} className="flex flex-col gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-ink">{g.name}</p>
                <div className="grid grid-cols-3 gap-2">
                  {g.slots.map((s) => {
                    const selected = draft.timeMin === s.startMin
                    const label = formatMin(s.startMin)
                    return (
                      <button
                        key={s.startMin}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        disabled={s.unavailable}
                        aria-label={s.unavailable ? `${label}, unavailable` : label}
                        tabIndex={s.startMin === timeTabStop ? 0 : -1}
                        onClick={() => setTime(s.startMin)}
                        className={cn(
                          "min-h-12 rounded-lg border-2 px-2 text-sm font-medium transition-colors duration-200 tabular-nums focus-ring",
                          s.unavailable
                            ? "cursor-not-allowed border-transparent bg-surface-card text-muted-ink line-through decoration-muted-ink/60"
                            : selected
                              ? "border-sage bg-sage text-alabaster"
                              : "border-border bg-alabaster text-ink hover:border-line-strong",
                        )}
                      >
                        {label}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

const fieldConfig: Record<
  DetailField,
  { label: string; type: string; autoComplete: string; inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"]; placeholder: string }
> = {
  name: { label: "Full Name", type: "text", autoComplete: "name", placeholder: "Jordan Lee" },
  email: { label: "Email", type: "email", autoComplete: "email", inputMode: "email", placeholder: "you@example.com" },
  phone: { label: "Mobile Number", type: "tel", autoComplete: "tel", inputMode: "tel", placeholder: "(503) 555-0123" },
}

export const detailFieldOrder: DetailField[] = ["name", "email", "phone"]

export function detailFieldId(formId: string, field: DetailField) {
  return `${formId}-${field}`
}

export function DetailsStep({ formId, onSubmit }: { formId: string; onSubmit: (e: React.FormEvent) => void }) {
  const { draft, errors, submitting, setField, goToStep } = useBooking()
  const treatment = getTreatment(draft.treatmentId)
  const noteId = `${formId}-note`

  const summary = [
    { label: "Visit", value: treatment?.name ?? "Not chosen", step: 1 as const, change: "Change visit type" },
    { label: "Date", value: draft.dayIso ? formatDayLong(draft.dayIso) : "Not chosen", step: 2 as const, change: "Change date" },
    { label: "Time", value: draft.timeMin !== null ? formatMin(draft.timeMin) : "Not chosen", step: 2 as const, change: "Change time" },
  ]

  return (
    <div className="flex flex-col gap-6">
      <dl className="flex flex-col rounded-xl bg-surface-card px-4 py-1">
        {summary.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3 border-b border-border py-1 last:border-b-0">
            <div className="flex min-w-0 flex-col py-2">
              <dt className="text-xs font-medium uppercase tracking-wider text-muted-ink">{row.label}</dt>
              <dd className="truncate text-sm font-medium text-ink tabular-nums">{row.value}</dd>
            </div>
            <button
              type="button"
              onClick={() => goToStep(row.step)}
              disabled={submitting}
              aria-label={row.change}
              className="min-h-12 shrink-0 rounded-sm px-2 text-sm font-semibold text-sage underline decoration-sage/40 underline-offset-4 hover:decoration-sage focus-ring disabled:opacity-60"
            >
              Change
            </button>
          </div>
        ))}
      </dl>

      <form id={formId} noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
        {detailFieldOrder.map((field) => {
          const cfg = fieldConfig[field]
          const id = detailFieldId(formId, field)
          const errorId = `${id}-error`
          const error = errors[field]
          return (
            <div key={field} className="flex flex-col gap-2">
              <Label htmlFor={id} className="text-sm font-semibold text-ink">
                {cfg.label}
              </Label>
              <Input
                id={id}
                name={field}
                type={cfg.type}
                autoComplete={cfg.autoComplete}
                inputMode={cfg.inputMode}
                placeholder={cfg.placeholder}
                value={draft[field]}
                disabled={submitting}
                onChange={(e) => setField(field, e.target.value)}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
                className="h-12 rounded-lg border-line-strong bg-alabaster px-3 text-base md:text-base"
              />
              {error && (
                <p id={errorId} className="text-sm text-destructive">
                  {error}
                </p>
              )}
            </div>
          )
        })}

        <div className="flex flex-col gap-2">
          <Label htmlFor={noteId} className="text-sm font-semibold text-ink">
            Anything that would help you feel comfortable?{" "}
            <span className="font-normal text-muted-ink">(optional)</span>
          </Label>
          <Textarea
            id={noteId}
            name="comfortNote"
            rows={3}
            maxLength={COMFORT_NOTE_MAX}
            value={draft.comfortNote}
            disabled={submitting}
            onChange={(e) => setField("comfortNote", e.target.value)}
            aria-describedby={`${noteId}-count`}
            placeholder="e.g. I prefer extra numbing, or I'd like breaks"
            className="min-h-24 rounded-lg border-line-strong bg-alabaster px-3 py-2 text-base md:text-base"
          />
          <p id={`${noteId}-count`} className="self-end text-xs text-muted-ink tabular-nums">
            {draft.comfortNote.length}/{COMFORT_NOTE_MAX}
          </p>
        </div>
        <p className="text-sm leading-relaxed text-muted-ink">
          No card or deposit. Prototype only: nothing you enter leaves this browser.
        </p>
      </form>
    </div>
  )
}
