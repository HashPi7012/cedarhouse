"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import { getTreatment, type TreatmentId } from "@/lib/clinic-data"
import {
  formatDayLong,
  formatMin,
  getNextOpenDays,
  isTimeValid,
  makeConfirmationCode,
  validateDetails,
  type DayOption,
  type DetailField,
  type FieldErrors,
} from "@/lib/booking"

export type Step = 1 | 2 | 3 | "confirmed"

export type Draft = {
  treatmentId: TreatmentId | null
  dayIso: string | null
  timeMin: number | null
  name: string
  email: string
  phone: string
  comfortNote: string
}

export type Confirmation = {
  code: string
  name: string
  treatment: string
  date: string
  time: string
}

const emptyDraft: Draft = {
  treatmentId: null,
  dayIso: null,
  timeMin: null,
  name: "",
  email: "",
  phone: "",
  comfortNote: "",
}

const AUTO_ADVANCE_MS = 300
const SUBMIT_DELAY_MS = 500

type BookingContextValue = {
  open: boolean
  step: Step
  draft: Draft
  days: DayOption[]
  errors: FieldErrors
  submitting: boolean
  confirmation: Confirmation | null
  timeClearedNote: string | null
  triggerRef: React.RefObject<HTMLElement | null>
  openBooking: (treatmentId?: TreatmentId, trigger?: HTMLElement | null) => void
  closeBooking: () => void
  handleClosed: () => void
  setTreatment: (id: TreatmentId) => void
  setDay: (iso: string) => void
  setTime: (min: number) => void
  setField: (field: DetailField | "comfortNote", value: string) => void
  goToStep: (step: 1 | 2 | 3) => void
  back: () => void
  submit: () => FieldErrors
  finish: () => void
}

const BookingContext = createContext<BookingContextValue | null>(null)

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<Step>(1)
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  const [days, setDays] = useState<DayOption[]>([])
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null)
  const [timeClearedNote, setTimeClearedNote] = useState<string | null>(null)

  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const submitTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const submittingRef = useRef(false)
  const resetOnClose = useRef(false)
  const triggerRef = useRef<HTMLElement | null>(null)

  const cancelAdvance = useCallback(() => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current)
    advanceTimer.current = null
  }, [])

  const scheduleAdvance = useCallback(
    (next: 2 | 3) => {
      cancelAdvance()
      advanceTimer.current = setTimeout(() => {
        advanceTimer.current = null
        setStep(next)
      }, AUTO_ADVANCE_MS)
    },
    [cancelAdvance],
  )

  useEffect(
    () => () => {
      cancelAdvance()
      if (submitTimer.current) clearTimeout(submitTimer.current)
    },
    [cancelAdvance],
  )

  const resetAll = useCallback(() => {
    setDraft(emptyDraft)
    setStep(1)
    setErrors({})
    setConfirmation(null)
    setTimeClearedNote(null)
    resetOnClose.current = false
  }, [])

  const openBooking = useCallback(
    (treatmentId?: TreatmentId, trigger?: HTMLElement | null) => {
      triggerRef.current =
        trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null)
      const nextDays = getNextOpenDays()
      setDays(nextDays)
      setDraft((prev) => {
        let next = prev
        if (next.dayIso && !nextDays.some((d) => d.iso === next.dayIso)) {
          next = { ...next, dayIso: null, timeMin: null }
        }
        if (treatmentId && !next.treatmentId) {
          next = { ...next, treatmentId }
        }
        return next
      })
      setOpen(true)
    },
    [],
  )

  const closeBooking = useCallback(() => {
    cancelAdvance()
    if (step === "confirmed") resetOnClose.current = true
    setOpen(false)
  }, [cancelAdvance, step])

  const handleClosed = useCallback(() => {
    if (resetOnClose.current) resetAll()
  }, [resetAll])

  const setTreatment = useCallback(
    (id: TreatmentId) => {
      setDraft((prev) => {
        if (prev.dayIso && prev.timeMin !== null && !isTimeValid(prev.dayIso, id, prev.timeMin)) {
          const name = getTreatment(id)?.name ?? "this visit"
          setTimeClearedNote(`${formatMin(prev.timeMin)} isn't open for ${name}. Pick a new time.`)
          return { ...prev, treatmentId: id, timeMin: null }
        }
        return { ...prev, treatmentId: id }
      })
      scheduleAdvance(2)
    },
    [scheduleAdvance],
  )

  const setDay = useCallback(
    (iso: string) => {
      cancelAdvance()
      setTimeClearedNote(null)
      setDraft((prev) => (prev.dayIso === iso ? prev : { ...prev, dayIso: iso, timeMin: null }))
    },
    [cancelAdvance],
  )

  const setTime = useCallback(
    (min: number) => {
      setTimeClearedNote(null)
      setDraft((prev) => ({ ...prev, timeMin: min }))
      scheduleAdvance(3)
    },
    [scheduleAdvance],
  )

  const setField = useCallback((field: DetailField | "comfortNote", value: string) => {
    setDraft((prev) => ({ ...prev, [field]: value }))
    if (field !== "comfortNote") {
      setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev))
    }
  }, [])

  const goToStep = useCallback(
    (next: 1 | 2 | 3) => {
      cancelAdvance()
      setStep(next)
    },
    [cancelAdvance],
  )

  const back = useCallback(() => {
    cancelAdvance()
    setStep((s) => (s === 3 ? 2 : s === 2 ? 1 : s))
  }, [cancelAdvance])

  const submit = useCallback((): FieldErrors => {
    if (submittingRef.current) return {}
    const found = validateDetails(draft)
    setErrors(found)
    if (Object.keys(found).length > 0) return found

    const treatment = getTreatment(draft.treatmentId)
    if (!treatment || !draft.dayIso || draft.timeMin === null) {
      setStep(!treatment ? 1 : 2)
      return {}
    }

    submittingRef.current = true
    setSubmitting(true)
    const snapshot: Confirmation = {
      code: makeConfirmationCode(),
      name: draft.name.trim(),
      treatment: treatment.name,
      date: formatDayLong(draft.dayIso),
      time: formatMin(draft.timeMin),
    }
    submitTimer.current = setTimeout(() => {
      submitTimer.current = null
      submittingRef.current = false
      setSubmitting(false)
      setConfirmation(snapshot)
      setStep("confirmed")
      toast(`Prototype booking confirmed for ${snapshot.name} — ${snapshot.date} at ${snapshot.time}`, {
        description: `Confirmation ${snapshot.code} · Demo only, nothing was booked.`,
      })
    }, SUBMIT_DELAY_MS)
    return {}
  }, [draft])

  const finish = useCallback(() => {
    resetOnClose.current = true
    setOpen(false)
  }, [])

  const value = useMemo<BookingContextValue>(
    () => ({
      open,
      step,
      draft,
      days,
      errors,
      submitting,
      confirmation,
      timeClearedNote,
      triggerRef,
      openBooking,
      closeBooking,
      handleClosed,
      setTreatment,
      setDay,
      setTime,
      setField,
      goToStep,
      back,
      submit,
      finish,
    }),
    [
      open,
      step,
      draft,
      days,
      errors,
      submitting,
      confirmation,
      timeClearedNote,
      openBooking,
      closeBooking,
      handleClosed,
      setTreatment,
      setDay,
      setTime,
      setField,
      goToStep,
      back,
      submit,
      finish,
    ],
  )

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
}

export function useBooking() {
  const ctx = useContext(BookingContext)
  if (!ctx) throw new Error("useBooking must be used inside <BookingProvider>")
  return ctx
}
