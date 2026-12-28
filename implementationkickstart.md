# Cedarhouse Dental — Implementation Kickstart

**Status:** Spec only. No application code has been written for this rebuild.
**Branch:** `v0/cedarhouse-rebuild` (base: `main`)
**Clean slate:** commit `1a9c140` removed the previous prototype (`app/`, `components/`, `lib/`, `public/` are empty). Project scaffold, config, dependencies, and lockfile are intact.

---

## 1. Purpose

Build a responsive, single-page prototype marketing site for the fictional **Cedarhouse Dental** (Dr. Nadia Benali, DDS — Pearl District, Portland, OR). The entire page serves **one primary call to action: Book Appointment**, which opens a 3-step mock booking drawer (shadcn `Sheet`) ending in a confirmation view and a `sonner` toast.

Tier 1 only: React client state, no API routes, no database, no environment variables, no persistence across refresh.

---

## 2. Locked decisions

| Area | Decision |
|---|---|
| Slate | Delete prior generated files and rebuild from scratch (done) |
| Drawer reopen | Resume the draft and the step it was left on |
| Step progression | Selecting a treatment (Step 1) or a time (Step 2) auto-advances after a ~300 ms pause; Back always works; Step 3 submits only via `Confirm Appointment` |
| Step 3 summary | Separate `Change` links per row: treatment row → Step 1, date/time rows → Step 2 |
| Treatment change | Keep held time if still valid for new duration and availability; otherwise clear and show inline note |
| Time groups | Morning / Afternoon / Late afternoon (no "Evening") |
| Today | Never offered; day chips start from tomorrow |
| Imagery | CSS/SVG tone-and-arch placeholders only; no generated or stock images |
| Prototype disclosure | Footer + per-item labels (reviews, prices, photos, results); no persistent header marker |
| Insurers | Generic labels only (`Most PPO plans`, `PPO dental networks`, `HSA / FSA`) |
| Breakpoints | `md` (768 px) for chrome (header nav swap, mobile bar); `lg` (1024 px) for two-column content splits |
| CTA budget | Header (desktop), hero, below treatments grid, results section, pre-footer band, mobile bottom bar, drawer confirm. No reviews-section CTA. No filled buttons inside treatment cards |
| Hero trust line | `Sample prototype · 12 years experience` (no invented star rating) |

---

## 3. Stack & environment

- Next.js 16.4.6 (App Router), React 19, TypeScript 5.7 strict.
- Tailwind CSS v4.3 with `@theme` tokens in `app/globals.css` (no `tailwind.config`).
- shadcn/ui, `base-nova` preset — generated components sit on **Base UI (`@base-ui/react`)**, not Radix. Exact APIs will be read from the generated files after `shadcn add`.
- `lucide-react` icons, `sonner` toasts.
- Fonts via `next/font/google`: `Fraunces` (display), `Plus_Jakarta_Sans` (UI/body).
- No new packages. No animation libraries.
- `next.config.mjs` today has `typescript.ignoreBuildErrors: true` — flip to `false` during the build and add baseline headers (section 12).

---

## 4. Design tokens

All tokens live in `app/globals.css` under `@theme`. Components reference tokens, never raw hex.

| Token | Value | Use |
|---|---|---|
| `--color-alabaster` | `#F7F5F0` | Page canvas, light sections, footer text on sage |
| `--color-surface-card` | `#EFECE5` | Cards, horizontal strips, selected option tint, slider frame |
| `--color-ink` | `#1E1D1B` | Headings, primary text |
| `--color-muted-ink` | `#5A564E` | Secondary text, captions |
| `--color-sage` | `#1F3A32` | Accents, icons, active borders, footer utility bar |
| `--color-terracotta` | `#A0402A` | **Only** `Book Appointment` and `Confirm Appointment` fills |
| `--color-terracotta-hover` | `#873522` | Hover/active state for the two fills |
| `--color-line-strong` | `#8A857A` | Form-control borders (≈3.4:1 on alabaster) |

Contrast notes (approximate, AA):
- terracotta on alabaster ≈ 5.9:1; white on terracotta ≈ 6.4:1; terracotta on surface-card ≈ 5.5:1 → all pass.
- muted-ink on alabaster ≈ 6.7:1.
- `ink/10` borders are decorative hairlines only; never use them on form inputs or any control boundary.

Rules enforced in implementation:
- Terracotta fills only on alabaster or surface-card. Never on sage.
- Focus ring: `sage` with 2 px offset colour matching the surface on light areas; `alabaster` ring inside the sage footer.
- `color-scheme: light` on `:root` so inputs and scrollbars do not invert in dark-mode browsers.
- `scroll-behavior: smooth` only inside `@media (prefers-reduced-motion: no-preference)`.
- `scroll-padding-top` ≈ header height (or `scroll-mt-24` per section).
- `tabular-nums` on every price, duration, time slot, hour, and code.

Typography:
- `--font-display: var(--font-fraunces)`, `--font-sans: var(--font-jakarta)` mapped in `@theme inline`, used as `font-display` / `font-sans`.
- Fraunces: `latin` subset, weights used only (e.g. 400/500 + 600), `display: "swap"`, no italic unless needed.
- Plus Jakarta Sans: `latin`, weights 400/500/600, `display: "swap"`.
- Body text ≥ 16 px, line-height 1.5 (leading-relaxed), headings `text-balance`, body paragraphs `text-pretty`.

---

## 5. File layout

```
app/layout.tsx                        fonts, metadata, viewport, html/body, BookingProvider, Toaster
app/globals.css                       @theme tokens, base rules
app/page.tsx                          server component composing sections
implementationkickstart.md            this document

lib/clinic-data.ts                    typed content + hours (single source of truth)
lib/booking.ts                        pure scheduling, validation, formatting helpers

components/booking/booking-provider.tsx   client context: draft, view, actions
components/booking/book-button.tsx        client CTA primitive: solid | text
components/booking/booking-drawer.tsx     Sheet shell, step router, confirmation
components/booking/booking-steps.tsx      Step1Treatment, Step2Schedule, Step3Details

components/header.tsx                 sticky header + mobile nav Sheet
components/mobile-booking-bar.tsx     fixed bottom CTA bar (md:hidden)
components/photo-placeholder.tsx      arch / tone-band placeholder primitive
components/treatment-grid.tsx
components/fees-strip.tsx
components/results-section.tsx
components/before-after-slider.tsx
components/about-section.tsx
components/reviews-section.tsx
components/faq-section.tsx
components/footer.tsx

public/                               favicon (icon.svg) generated at build time
```

Server/client boundary: page and all sections are server components. Only `booking-provider`, `book-button`, `booking-drawer`, `booking-steps`, `header` (nav sheet), `mobile-booking-bar`, and `before-after-slider` are `"use client"`. Sections open the drawer by rendering `<BookButton>`; no handlers are passed from server to client.

---

## 6. Content model — `lib/clinic-data.ts`

Typed exports, no JSX.

**clinic** — name `Cedarhouse Dental`, wordmark `Cedarhouse.`, dentist `Dr. Nadia Benali, DDS`, address `418 NW 11th Ave, Pearl District, Portland, OR 97209`, phone `(503) 555-0148` (`tel:+15035550148`), experience `12 years`, copyright `© 2026 Cedarhouse Dental · Prototype Demo — Fictional clinic, persona & pricing`.

**hours** — minutes from midnight per weekday:

| Day | Open | Close | Display |
|---|---|---|---|
| Mon–Thu | 480 | 1080 | 8:00 AM – 6:00 PM |
| Fri | 480 | 900 | 8:00 AM – 3:00 PM |
| Sat | 540 | 780 | 9:00 AM – 1:00 PM |
| Sun | — | — | Closed |

**treatments** (`Treatment`: `id`, `name`, `durationLabel`, `durationMin`, `priceLabel`, `priceNote`, `comfort`, `description`):

| id | Name | Price label | Duration | Comfort | Description gist |
|---|---|---|---|---|---|
| `checkup` | Routine Checkup & Cleaning | `~$165–$220` | `60 min` (60) | Gentle ultrasonic polish | Exam, low-radiation X-rays if needed, gentle clean; no upsell |
| `cosmetic` | Cosmetic Consultation | `~$95` (applied to care) | `45 min` (45) | Zero-pressure digital preview | Look at photos together, talk options, estimate before anything begins |
| `whitening` | In-Chair Whitening | `~$450–$550` | `75 min` (75) | Low-sensitivity formula | Shade review, in-chair session, aftercare kit, take-home guidance |
| `urgent` | Tooth Pain / Urgent Visit | `~$120` exam | `30–45 min` (45) | Same-week, numbing-first relief | Find the cause first, numb before anything uncomfortable, plain-English next steps |

**fees** — three principles (`Written estimate before treatment`, `Direct billing for most PPO plans`, `HSA / FSA cards accepted`) with lucide icons; `insuranceLabels = ["Most PPO plans", "PPO dental networks", "HSA / FSA"]`; note `Sample prototype acceptance list — confirm benefits at visit.`

**carePillars** — `Pause anytime with a raised hand`, `Plain-English estimates before we begin`, `Quiet rooms with headphones & warm lighting`.

**reviews** — 3 sample cards, each `{ quote, name, visitType, badge: "Prototype Sample Review" }`. Fictional first name + initial; themes: easy online booking (no phone tag), first visit in years without judgment, calm whitening consult. Wording stays modest, no medical claims.

**faq** — 5 items, questions fixed by brief:
1. I haven't been to a dentist in years—will I be judged?
2. Do I need a credit card or deposit to book?
3. Do you accept dental insurance?
4. What if I'm nervous about pain or needles?
5. How do I reschedule or cancel an appointment?

Answers: 2–3 sentences each, plain English, Dr. Benali's voice. Insurance answer points to the fees strip rather than repeating brand names. "Reschedule" answer explains calling the urgent line or noting it in the demo.

**nav** — `Treatments (#treatments)`, `Fees (#fees)`, `About Dr. Benali (#about)`.

**hero/microcopy** —
- Eyebrow: `Pearl District, Portland · New Patients Welcome`
- H1: `Unrushed dentistry. Book online in 60 seconds.`
- Sub: calm preventative and cosmetic care without rushed visits or phone tag.
- Micro: `No deposit required · Instant confirmation · 60-second booking`
- Trust: `Sample prototype · 12 years experience`

**footer copy** — pre-footer heading `Ready for an unhurried visit?`; line `New patient exams open · No deposit required · Instant confirmation`; urgent link `Toothache? Call (503) 555-0148`.

---

## 7. Scheduling — `lib/booking.ts` (pure, no React)

- `CLINIC_TZ = "America/Los_Angeles"`; every date computed for that zone, never the visitor's.
- `getNextOpenDays(from = now, count = 5)`: start at **tomorrow in clinic time**, skip weekday 0 (Sunday), walk forward until `count` days found. Each entry `{ iso: "YYYY-MM-DD", weekday: "Mon", month: "Dec", day: 29 }` computed from a noon-UTC date plus `Intl.DateTimeFormat("en-US", { timeZone: CLINIC_TZ, ... })` so DST cannot shift the label. Never includes today. Deterministic for a given clinic date.
- `getSlotsForDay(iso, treatmentId)`: build a 30-minute start grid from the day's open to `close − treatment.durationMin` inclusive, last start must fit the full duration. Map each start to a group:
  - Morning: start < 720 (12:00)
  - Afternoon: 720 ≤ start < 960 (16:00)
  - Late afternoon: start ≥ 960
  Groups with no slots are omitted. Saturday naturally yields Morning only; Friday yields Morning + Afternoon; Mon–Thu may include Late afternoon (last start 5:00 PM for a 60-min visit).
- `isSlotUnavailable(iso, startMin)`: deterministic FNV-1a 32-bit hash over `${iso}:${startMin}`; unavailable when `hash % 7 === 0`. Index 0 of each day is never disabled. Same day always produces the same grid; no randomness in render.
- `isTimeValid(iso, treatmentId, startMin)`: slot exists in the grid for that day and treatment and is available. Used after a treatment change or when resuming a draft.
- Formatting helpers: `formatMin(min)` → `9:40 AM`, `formatPrice`, `formatDayChip(iso)`.
- Validation helpers: `validateName`, `validateEmail`, `validatePhone`, `validateDraft` returning a `FieldErrors` map. Rules and copy in section 9.

---

## 8. Booking state — `components/booking/booking-provider.tsx`

**Draft**
```
treatmentId: TreatmentId | null
dayIso: string | null
timeMin: number | null
name, email, phone, comfortNote: string
```

**View machine**

| View | Meaning | Allowed moves |
|---|---|---|
| `closed` | Drawer hidden; draft retained | `openBooking(id?)` → `step1` (or resumes last view if a draft exists and was not completed) |
| `step1` | What brings you in? | select treatment → timer 300 ms → `step2`; close → `closed` |
| `step2` | Day & time | select day (clears time) → stay; select time → timer 300 ms → `step3`; Back → `step1`; close → `closed` |
| `step3` | Details + summary | Back → `step2`; submit → `submitting`; Change links → `step1` (treatment) or `step2` (date/time); close → `closed` |
| `submitting` | 500 ms simulated submit, button disabled, inputs locked | → `confirmed` (single fire) or back to `step3` with errors |
| `confirmed` | Confirmation panel | `Done` → `closed`, clears draft, `view` reset for next booking |

Rules:
- `openBooking(treatmentId?)`: if a draft was left incomplete, resume draft + last step (preselecting `treatmentId` only when there is no draft). After `Done`, the next `openBooking` starts clean at `step1`.
- Selecting a treatment: set `treatmentId`; if `dayIso`/`timeMin` exist and `isTimeValid` fails, clear time and flag `timeClearedNote` for Step 2/3. Schedule auto-advance only if no time was cleared? **Yes** — advance anyway to Step 2 so the user can re-pick; the cleared-time note appears there.
- Changing the day: set `dayIso`, clear `timeMin`.
- Auto-advance timer: single `ref` timer, cleared on Back, close, unmount, or any manual navigation; after firing, move focus to the next step heading.
- Close (overlay, Esc, X): cancel timer, keep draft, `view → closed`.
- `submit`: validate → if errors, focus first invalid field, remain `step3`; else `submitting` → 500 ms → generate code once, build summary snapshot, `view → confirmed`, fire toast once, focus confirmation heading.
- Confirmation code: `CH-` + 4 digits from `((Date.now() % 9000) + 1000)` or a module counter; fixed at confirmation, shown in view and toast.

**Context value:** `{ view, draft, errors, submitting, confirmation, timeClearedNote, openBooking, closeBooking, finish, setTreatment, setDay, setTime, setField, back, changeToStep, submit }`.

---

## 9. Validation & error copy

| Field | Rule | Error copy |
|---|---|---|
| Full Name | trim; 2–80 chars | `Add your name so we know who to expect.` |
| Email | trim; `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`; ≤ 254 | `Enter an email for the confirmation.` |
| Mobile | strip non-digits; 10 digits, or 11 starting with `1` | `Enter a 10-digit mobile number.` |
| Comfort note | optional; ≤ 280 chars | counter only, no error |

- `<form noValidate>`; errors shown inline under each field (`aria-describedby`, `aria-invalid`), focus moved to the first invalid field on submit.
- Validate on submit (and clear a field's error on edit). No validation on blur.
- No data leaves the browser; nothing is stored.

---

## 10. Component specs

### 10.1 `photo-placeholder.tsx`
Server primitive with `variant: "arch" | "panel"`, `label`, optional `tone` (alabaster/sand/sage bands). Renders layered CSS bands, a curved plaster-arch silhouette, a thin geometric line motif, and a small muted label (`Photo placeholder: Sunlit walnut & plaster reception`). `role="img"` + `aria-label`. No raw hex; tokens only. Used in hero (tall arch), about (portrait arch), and slider frame.

### 10.2 `header.tsx` (client)
- `sticky top-0 z-40`, `bg-alabaster/90 backdrop-blur-md`, bottom hairline `ink/10`.
- Left: `Cedarhouse.` wordmark (`font-display`) → `#top`.
- Center (`hidden md:flex`): 3 anchor links; Right (`hidden md:inline-flex`): `BookButton` solid.
- Mobile (`md:hidden`): wordmark + `Menu` button (min-h-12) opening a `Sheet` with the 3 anchors plus the urgent phone as plain text link. Sheet has `SheetTitle` (`Menu`), closes on anchor click, then scrolls to the section after close (avoids dialog scroll-lock swallowing the jump).
- Anchor links close the drawer if open and call scroll with focus management.

### 10.3 `mobile-booking-bar.tsx` (client)
- `fixed bottom-0 inset-x-0 z-40 md:hidden bg-alabaster/95 backdrop-blur-md border-t border-ink/10 px-4 py-3`, bottom padding includes `env(safe-area-inset-bottom)`.
- Full-width `min-h-12` terracotta `Book Appointment` + micro-copy `No deposit required · Instant confirmation`.

### 10.4 Hero (`#top`)
- `lg:grid-cols-[1.05fr_0.95fr]` split (stacked below `lg`), `py-16 md:py-24`, `max-w-6xl`.
- Left: eyebrow, Fraunces H1, subheadline, solid `BookButton` (`min-h-12 px-7`), micro-copy, trust line.
- Right: tall arch photo placeholder (`rounded-t-[999px] rounded-b-2xl` on a surface-card base).

### 10.5 Treatments (`#treatments`)
- Heading `Clear care, upfront answers.`; 2×2 grid at `md` (1 col mobile) of surface-card cards (shadcn `Card`, no border, generous padding).
- Each card: name (Fraunces), price + duration row (`tabular-nums`), comfort line, short description, underlined text `BookButton variant="text"` labelled `Select & book this visit` → `openBooking(id)`. Card body itself is not clickable (no nested interactives).
- Below grid: centered solid `BookButton`; caption `Prices are approximate sample prototype estimates in USD.`

### 10.6 Fees strip (`#fees`)
- Full-width surface-card band with top/bottom hairlines, `max-w-6xl` inside.
- Row 1: 3 principles with 20 px lucide icons (e.g. `FileText`, `ShieldCheck`, `CreditCard`).
- Row 2: generic badge strip (`Badge` variant outline, monochrome) + adjacent note `Sample prototype acceptance list — confirm benefits at visit.`

### 10.7 Results (`#results`) + `before-after-slider.tsx`
- `lg:grid-cols-2`: slider left, editorial copy + quiet solid `BookButton` right.
- Slider: container `relative aspect-[4/3] rounded-2xl overflow-hidden bg-surface-card`; two absolutely positioned layers (Before: `Mild surface staining & slight edge wear`; After: `Subtle brightening & conservative edge bonding`) built from CSS/SVG tone compositions in a shared geometry; clipping via `clip-path: inset(0 calc(100% - var(--pos)) 0 0)` driven by the range value.
- Native `<input type="range" min=0 max=100 step=5 defaultValue=50>` stretched over the panel, transparent, `aria-label="Compare before and after whitening illustration"`, `aria-valuetext` = `${value}% before, ${100 - value}% after`. `touch-action: pan-y` and pointer target limited so page scroll still works.
- Handle: vertical bar + `MoveHorizontal` circle thumb, `aria-hidden`; visible focus ring when the input is focused (`focus-within`). `Before`/`After` corner badges.
- Caption: `Prototype visual placeholder — replace with consented patient photography` + `Illustration only; results vary by patient.`

### 10.8 About (`#about`)
- `lg:grid-cols-[0.9fr_1.1fr]`; left portrait arch placeholder (`Photo placeholder: Dr. Nadia Benali in sunlit studio`); right Fraunces heading `Dentistry that slows down with you.`, first-person note, 3 care pillars with small sage icons, credentials caption `Dr. Nadia Benali, DDS · 12 years experience · Fictional prototype bio`.

### 10.9 Reviews (`#reviews`)
- 3-col at `md`, 1 col mobile; surface-card `Card`s; each with a muted `Badge` `Prototype Sample Review`, quote (`font-display` large quote or sans), name + visit type. No CTA button here.

### 10.10 FAQ (`#faq`)
- `max-w-3xl mx-auto`; shadcn `Accordion` (`type="single" collapsible`); triggers `min-h-12`, text-left, chevron; answers `text-muted-ink`. Matches whatever API shape the generated `base-nova` accordion exposes.

### 10.11 Footer (`components/footer.tsx`)
- Upper band (alabaster): centered Fraunces `Ready for an unhurried visit?`, reassurance line, solid `BookButton`.
- Lower utility bar (sage, alabaster text, `pt-14 pb-24 md:pb-12`): 3 columns —
  1. wordmark + hours table (`tabular-nums`, Mon–Sun).
  2. anchors + underlined plain link `Toothache? Call (503) 555-0148`.
  3. address + `Privacy` / `Accessibility` buttons that show `toast("Placeholder legal page in prototype")`.
- Bottom hairline + copyright line.

### 10.12 `book-button.tsx` (client)
- Props: `variant: "solid" | "text"`, `treatmentId?`, `children`, `className`.
- Represents the only two terracotta/text entry points. Calls `openBooking(treatmentId)`. Renders shadcn `Button` for solid, a styled `<button>` with underline + `min-h-12` for text. Solid: `bg-terracotta text-white hover:bg-terracotta-hover`, `min-h-12`, `px-7`, `rounded-full`, focus ring sage.
- `disabled` state with `opacity-60` used in drawer submit.

### 10.13 `booking-drawer.tsx` + `booking-steps.tsx` (client)
- Mounted once inside the provider. shadcn `Sheet`; mobile: bottom sheet (`inset-x-0 bottom-0 max-h-[92svh] rounded-t-2xl`), `sm+`: right side panel (`sm:max-w-lg`). Content is a flex column: header (title + step indicator + close), scrollable body (`flex-1 overflow-y-auto`), sticky action row (`border-t`, `pb-[env(safe-area-inset-bottom)]`).
- `SheetTitle` on every view; description used for step subtitle.
- **Step 1** — heading `What brings you in?`; `role="radiogroup"` of 4 cards (button `role="radio"`, `aria-checked`, roving tabindex + arrow keys), `min-h-12`, duration + price + comfort visible. Active: sage border + surface-card tint. Selecting triggers auto-advance.
- **Step 2** — heading `Pick a day & time`. Day chips (`role="radiogroup"`, horizontal scroll, `tabular-nums`): `Mon · 29 Dec` style; selected = sage fill text alabaster. Below: time chips grouped by Morning / Afternoon / Late afternoon; unavailable chips `disabled` + `aria-disabled` and a muted strikethrough/text, never colour alone. Day chips computed when drawer opens from `getNextOpenDays`. Changing day clears time. Selecting a time triggers auto-advance.
- **Step 3** — heading `Your details`. Summary strip (`Treatment · Date · Time`) with per-row `Change` buttons (treatment → Step 1, date → Step 2, time → Step 2). Inputs: Full Name, Email, Mobile (all `Label` + `Input` with visible `line-strong` border, `min-h-12`), optional comfort note. Errors inline. Action row: `Back` text button + full-width `Confirm Appointment` terracotta button.
- **Confirmed** — code (`CH-####`, `font-display`, `tabular-nums`), summary lines, note `Demo confirmation only — no card charged, no real appointment created`, quiet `Done` button. Focus moves here on entry.
- **Step indicator:** `Step X of 3` text plus three small arch-topped segments in sage (filled for current/past), `aria-current="step"` on the current segment; hidden on the confirmation view.
- Back: quiet text button visible on Steps 2 and 3.
- Toast: `Prototype booking confirmed for [Name] — [Date] at [Time]`; one call per confirmation.

---

## 11. Accessibility checklist

- Landmarks: `header`, `main`, sections with accessible names (`aria-labelledby` pointing at their headings), `footer`.
- Keyboard paths: header → nav → CTA; drawer open → Step 1 radio group (arrows) → auto-advance focus on heading → Step 2 day/time → Step 3 fields → submit → confirmation → `Done` → focus returns to the trigger button.
- Focus is never lost across step changes; auto-advance moves focus to the new heading (`tabIndex={-1}`).
- Dialog semantics from the generated Sheet: focus trap, Esc to close, overlay click closes, `aria-modal`, labelled by `SheetTitle`.
- Time/unavailable states announced in text, not just colour. Prices, durations, times, hours use `tabular-nums`.
- Touch targets ≥ 48 px (`min-h-12`) for all buttons, chips, accordion triggers, and text links (text links get vertical padding).
- Contrast: tokens above; form borders use `line-strong`; focus rings visible on both light and sage surfaces.
- Motion: `prefers-reduced-motion` disables smooth scrolling; transitions are colour/transform only, 200 ms, no motion-only meaning.
- Images/illustrations: `role="img"` + descriptive `aria-label` on placeholders; slider has `aria-valuetext`.
- No `#` links; placeholder legal actions are buttons that toast.
- `html lang="en"`, `color-scheme: light`.

---

## 12. Metadata, config & hardening

- `app/layout.tsx` metadata:
  - `title: "Cedarhouse Dental — Unhurried dentistry in Pearl District, Portland"`
  - `description`: one sentence, calm, mentions online booking, Pearl District, Dr. Benali. Prototype wording kept out of the title; footer carries disclosure.
  - `openGraph` title/description, `icons` → `/icon.svg`.
  - No `LocalBusiness` JSON-LD (fictional clinic).
- `viewport` export: `themeColor: "#F7F5F0"`, `viewportFit: "cover"`, default width/initialScale.
- `<html lang="en" className="bg-alabaster">`, `<body>` `bg-alabaster text-ink font-sans antialiased`.
- `next.config.mjs`: `typescript.ignoreBuildErrors: false`; `headers()` with `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`. No `X-Frame-Options` (public showcase). No CSP in this pass.
- `<Toaster />` mounted once in layout: default position, `position="top-center"` on mobile via responsive offset (kept clear of the bottom bar), `richColors={false}`, tokenised styles.
- No env vars, no API routes, no storage.

---

## 13. Build order

1. `shadcn add button sheet accordion card input label badge separator sonner`; read the generated component files to confirm Base UI APIs.
2. `app/globals.css` tokens + base rules; `app/layout.tsx` fonts, metadata, viewport, provider shell, Toaster; `public/icon.svg`.
3. `lib/clinic-data.ts`, `lib/booking.ts`.
4. `components/photo-placeholder.tsx`; `header.tsx`; `mobile-booking-bar.tsx`; sections (hero, treatments, fees, results + slider, about, reviews, FAQ, footer); `app/page.tsx`.
5. `booking-provider.tsx`, `book-button.tsx`, `booking-drawer.tsx`, `booking-steps.tsx`; wire CTAs.
6. Polish: spacing rhythm, arch motif consistency, focus styles, reduced-motion, empty/error states.

---

## 14. Validation checklist

- `pnpm exec tsc --noEmit` clean.
- Dev server starts; page compiles with no console errors or hydration warnings.
- Browser screenshots at 375, 768, 1024, 1440: no horizontal scroll, no overlap with sticky header or bottom bar, hero/About/Results stack below `lg`, tablet uses stacked content with header CTA visible.
- Keyboard-only booking run: open from hero → arrow-select treatment → auto-advance → pick day/time → fill invalid details (see inline errors, focus first invalid) → valid submit → confirmation + toast → Done → focus returns to hero button.
- Reopen mid-flow resumes draft and step; after Done a new booking starts clean.
- Slider: mouse drag, touch swipe, arrow keys work; vertical page scroll not trapped; `aria-valuetext` updates; focus ring visible.
- Reduced-motion: no smooth scroll, no unexpected animation.
- Mobile nav: anchors close the sheet and land with heading clear of the sticky header.
- Contrast spot-check: input borders, focus rings on alabaster and sage, muted text, terracotta/white.
- Footer legal buttons toast the placeholder message; urgent phone link is `tel:`.

---

## 15. Out of scope

- Backend, database, real appointment creation or email sending.
- Persistence across refresh (accepted: in-memory draft only).
- Dark mode, i18n, analytics, A/B flags.
- Photography, generated images, or real patient content.
- Legal pages (placeholder toast only).
