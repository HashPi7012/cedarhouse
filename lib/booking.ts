import { getTreatment, hours, type TreatmentId, type Weekday } from "@/lib/clinic-data"

export const CLINIC_TZ = "America/Los_Angeles"
const SLOT_STEP_MIN = 30

export type DayOption = {
  iso: string
  weekday: string
  weekdayLong: string
  month: string
  day: number
}

export type SlotGroupName = "Morning" | "Afternoon" | "Late afternoon"

export type Slot = { startMin: number; unavailable: boolean }

export type SlotGroup = { name: SlotGroupName; slots: Slot[] }

function clinicToday(now: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CLINIC_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now)
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value)
  return { y: get("year"), m: get("month"), d: get("day") }
}

/** Calendar dates are anchored at noon UTC so weekday and labels never shift with DST or the visitor's zone. */
function isoToUtcNoon(iso: string) {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d, 12))
}

function toIso(date: Date) {
  return date.toISOString().slice(0, 10)
}

function weekdayOf(iso: string) {
  return isoToUtcNoon(iso).getUTCDay() as Weekday
}

export function getNextOpenDays(now: Date = new Date(), count = 5): DayOption[] {
  const { y, m, d } = clinicToday(now)
  const days: DayOption[] = []
  for (let offset = 1; days.length < count && offset < 30; offset++) {
    const date = new Date(Date.UTC(y, m - 1, d + offset, 12))
    const iso = toIso(date)
    if (!hours[weekdayOf(iso)]) continue
    days.push({
      iso,
      weekday: date.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" }),
      weekdayLong: date.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" }),
      month: date.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" }),
      day: date.getUTCDate(),
    })
  }
  return days
}

function fnv1a(input: string) {
  let hash = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

export function isSlotUnavailable(iso: string, startMin: number, index: number) {
  if (index === 0) return false
  return fnv1a(`${iso}:${startMin}`) % 7 === 0
}

function groupFor(startMin: number): SlotGroupName {
  if (startMin < 720) return "Morning"
  if (startMin < 960) return "Afternoon"
  return "Late afternoon"
}

export function getSlotsForDay(iso: string, treatmentId: TreatmentId): SlotGroup[] {
  const window = hours[weekdayOf(iso)]
  const treatment = getTreatment(treatmentId)
  if (!window || !treatment) return []

  const groups: SlotGroup[] = []
  let index = 0
  for (let start = window.open; start + treatment.durationMin <= window.close; start += SLOT_STEP_MIN) {
    const name = groupFor(start)
    let group = groups.find((g) => g.name === name)
    if (!group) {
      group = { name, slots: [] }
      groups.push(group)
    }
    group.slots.push({ startMin: start, unavailable: isSlotUnavailable(iso, start, index) })
    index++
  }
  return groups
}

export function isTimeValid(iso: string, treatmentId: TreatmentId, startMin: number) {
  return getSlotsForDay(iso, treatmentId).some((g) =>
    g.slots.some((s) => s.startMin === startMin && !s.unavailable),
  )
}

export function formatMin(min: number) {
  const h24 = Math.floor(min / 60)
  const m = min % 60
  const suffix = h24 >= 12 ? "PM" : "AM"
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h12}:${m.toString().padStart(2, "0")} ${suffix}`
}

export function formatDayLong(iso: string) {
  return isoToUtcNoon(iso).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })
}

export type DetailField = "name" | "email" | "phone"
export type FieldErrors = Partial<Record<DetailField, string>>

export const COMFORT_NOTE_MAX = 280

export function validateName(value: string) {
  const v = value.trim()
  return v.length >= 2 && v.length <= 80 ? undefined : "Add your name so we know who to expect."
}

export function validateEmail(value: string) {
  const v = value.trim()
  return v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
    ? undefined
    : "Enter an email for the confirmation."
}

export function validatePhone(value: string) {
  const digits = value.replace(/\D/g, "")
  const ok = digits.length === 10 || (digits.length === 11 && digits.startsWith("1"))
  return ok ? undefined : "Enter a 10-digit mobile number."
}

export function validateDetails(details: { name: string; email: string; phone: string }): FieldErrors {
  const errors: FieldErrors = {}
  const name = validateName(details.name)
  const email = validateEmail(details.email)
  const phone = validatePhone(details.phone)
  if (name) errors.name = name
  if (email) errors.email = email
  if (phone) errors.phone = phone
  return errors
}

export function makeConfirmationCode() {
  return `CH-${Math.floor(1000 + Math.random() * 9000)}`
}
