export const clinic = {
  name: "Cedarhouse Dental",
  wordmark: "Cedarhouse.",
  dentist: "Dr. Nadia Benali, DDS",
  dentistShort: "Dr. Benali",
  addressLines: ["418 NW 11th Ave", "Pearl District, Portland, OR 97209"],
  phoneDisplay: "(503) 555-0148",
  phoneHref: "tel:+15035550148",
  experience: "12 years",
  copyright:
    "© 2026 Cedarhouse Dental · Prototype Demo — Fictional clinic, persona & pricing",
} as const

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

/** Opening hours in minutes from midnight, keyed by JS weekday (0 = Sunday). */
export const hours: Record<Weekday, { open: number; close: number } | null> = {
  0: null,
  1: { open: 480, close: 1080 },
  2: { open: 480, close: 1080 },
  3: { open: 480, close: 1080 },
  4: { open: 480, close: 1080 },
  5: { open: 480, close: 900 },
  6: { open: 540, close: 780 },
}

export const hoursDisplay = [
  { days: "Mon – Thu", time: "8:00 AM – 6:00 PM" },
  { days: "Friday", time: "8:00 AM – 3:00 PM" },
  { days: "Saturday", time: "9:00 AM – 1:00 PM" },
  { days: "Sunday", time: "Closed" },
] as const

export type TreatmentId = "checkup" | "cosmetic" | "whitening" | "urgent"

export type Treatment = {
  id: TreatmentId
  name: string
  durationLabel: string
  durationMin: number
  priceLabel: string
  priceNote?: string
  comfort: string
  description: string
}

export const treatments: Treatment[] = [
  {
    id: "checkup",
    name: "Routine Checkup & Cleaning",
    durationLabel: "60 min",
    durationMin: 60,
    priceLabel: "~$165–$220",
    comfort: "Gentle ultrasonic polish",
    description:
      "A full exam, low-radiation X-rays only if you need them, and an unhurried clean. No upsell at the end.",
  },
  {
    id: "cosmetic",
    name: "Cosmetic Consultation",
    durationLabel: "45 min",
    durationMin: 45,
    priceLabel: "~$95",
    priceNote: "applied to care",
    comfort: "Zero-pressure digital preview",
    description:
      "We look at photos together, talk through options, and give you a written estimate before anything begins.",
  },
  {
    id: "whitening",
    name: "In-Chair Whitening",
    durationLabel: "75 min",
    durationMin: 75,
    priceLabel: "~$450–$550",
    comfort: "Low-sensitivity formula",
    description:
      "Shade review, a single in-chair session, an aftercare kit, and simple take-home guidance.",
  },
  {
    id: "urgent",
    name: "Tooth Pain / Urgent Visit",
    durationLabel: "30–45 min",
    durationMin: 45,
    priceLabel: "~$120",
    priceNote: "exam",
    comfort: "Same-week, numbing-first relief",
    description:
      "We find the cause first, numb before anything uncomfortable, and explain next steps in plain English.",
  },
]

export function getTreatment(id: TreatmentId | null | undefined) {
  return treatments.find((t) => t.id === id) ?? null
}

export const feePrinciples = [
  {
    icon: "file",
    title: "Written estimate before treatment",
    body: "You see the number and agree to it before we start. No surprises at the desk.",
  },
  {
    icon: "shield",
    title: "Direct billing for most PPO plans",
    body: "We send the claim for you and tell you upfront what your plan is likely to cover.",
  },
  {
    icon: "card",
    title: "HSA / FSA cards accepted",
    body: "Pay with pre-tax health accounts. No deposit is needed to book.",
  },
] as const

export const insuranceLabels = ["Most PPO plans", "PPO dental networks", "HSA / FSA"]
export const insuranceNote = "Sample prototype acceptance list — confirm benefits at visit."

export const carePillars = [
  { icon: "hand", text: "Pause anytime with a raised hand" },
  { icon: "file", text: "Plain-English estimates before we begin" },
  { icon: "headphones", text: "Quiet rooms with headphones & warm lighting" },
] as const

export const reviews = [
  {
    quote:
      "I booked on my lunch break in about a minute. No phone tag, no hold music. The confirmation was waiting before I closed the tab.",
    name: "Priya S.",
    visitType: "Routine Checkup",
  },
  {
    quote:
      "It had been six years. Dr. Benali didn't lecture me once — she just explained what she saw and what we could do first.",
    name: "Marcus T.",
    visitType: "First visit in years",
  },
  {
    quote:
      "The whitening consult felt like a conversation, not a sales pitch. I left with a written estimate and time to think.",
    name: "Elena R.",
    visitType: "Cosmetic Consultation",
  },
] as const

export const faqs = [
  {
    q: "I haven't been to a dentist in years—will I be judged?",
    a: "Never. Most of my new patients have been away for a while, and that's exactly why we slow down. We start with a conversation, look together, and only plan what you're comfortable with.",
  },
  {
    q: "Do I need a credit card or deposit to book?",
    a: "No. Booking online takes about a minute and asks only for your name, email, and mobile number. Nothing is charged until you've seen and agreed to a written estimate.",
  },
  {
    q: "Do you accept dental insurance?",
    a: "We bill most PPO plans directly and accept HSA and FSA cards. The fees section above lists what we work with; we'll confirm your specific benefits at your visit.",
  },
  {
    q: "What if I'm nervous about pain or needles?",
    a: "Tell us — it changes how we work. We use numbing gel before any injection, go at your pace, and you can pause at any moment by raising your hand.",
  },
  {
    q: "How do I reschedule or cancel an appointment?",
    a: "Reply to your confirmation email or call us, and we'll move things around without a fee. In this prototype, bookings aren't stored, so there's nothing to cancel.",
  },
] as const

export const nav = [
  { label: "Treatments", href: "#treatments" },
  { label: "Fees", href: "#fees" },
  { label: "About Dr. Benali", href: "#about" },
] as const
