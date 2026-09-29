# Odoline Design System

> **The brain doc for building UI.** Read this before creating or changing any page or component.
> Everything here reflects what is already in the code. When in doubt, copy the reference
> implementation named in each section instead of inventing a new pattern.

**Reference implementations** (the canonical examples of this system):

| Surface | File |
|---|---|
| Landing page (all patterns) | `src/components/sections/*` |
| Login (form patterns, split layout) | `src/features/auth/component/login-form.tsx` |
| Product mock / dashboard cards | `src/components/sections/HeroDashboard.tsx` |
| Tokens + utilities + motion | `src/app/globals.css` |
| Shared primitives | `src/components/ui/{section,section-heading,container,button,journey-line}.tsx` |

---

## 1. Design principles

1. **Calm, premium, trustworthy.** The audience is car-dealership owners handing over their business.
   Restraint signals trust. Whitespace is a feature, not empty space.
2. **Editorial, not "SaaS template".** Numbered section eyebrows, big confident headings, hairline
   rules, and lists that read like a well-set brochure. Avoid a grid of identical floating cards.
3. **One continuous line.** The signature motif: every car's life is one line (purchase → delivery,
   an odometer). Use it for timelines, steps, progress, and decoration. Don't invent other
   decorative motifs.
4. **Contrast through surfaces, not effects.** Rhythm comes from alternating warm-light canvas and
   deep-ink panels. **Never** use purple gradients, floating blobs, glassmorphism or glow orbs.
5. **Truthful UI.** No invented stats, testimonials, customers or badges ("Zero errors ✓",
   "14 cars sold"). Sample data in product mocks must be labelled as an illustration (see §11).

---

## 2. Color tokens

**Rule: components use token utilities only. Never raw hex/rgb, and never Tailwind palette colors
(`bg-slate-500`, `text-amber-700`).** Tokens switch automatically in dark mode (`.dark` on `<html>`).

### Surfaces

| Utility | Use | Light | Dark |
|---|---|---|---|
| `bg-canvas` | Page background, default sections | `#faf8f4` warm off-white | `#0f0e17` |
| `bg-card` | Cards, inputs, raised content | `#ffffff` | `#181724` |
| `bg-inset` | Alternate sections, wells, frame "mats", icon tiles | `#f3f0ea` | `#13121c` |
| `bg-elevated` | Floating surfaces | `#ffffff` | `#1f1d2e` |
| `bg-footer` | **Deep-ink panels** (dark sections, brand panel, price panel, final CTA) | `#121212` | `#0a0910` |

### Text

| Utility | Use |
|---|---|
| `text-ink` | Headings, primary text, values |
| `text-ink-muted` | Body copy, descriptions |
| `text-ink-subtle` | Small meta labels, indexes, captions (still ≥ 4.5:1) |
| `text-footer-ink` / `text-footer-muted` | Text on `bg-footer` panels |
| `text-inverse` | White text on accent fills |

### Brand & state

| Utility | Meaning | Rules |
|---|---|---|
| `accent` (`#6c4dff` violet) | Brand, progress, completed stages, focus, links | Small doses: dots, lines, icons, one highlighted bar. Never large violet backgrounds. |
| `accent-light` | Tinted fills (icon tiles, first KPI card, check bubbles) | |
| `highlight` (`#ffd34d` yellow) | **"Current / now / the one thing"**: current stage, headline phrase highlight, final step | Text on it is always `text-highlight-ink`. Max one or two uses per screen. |
| `highlight-light` | Soft yellow chips ("Booked") | |
| `lime` / `lime-light` | Positive badges (legacy; prefer `success`) | |
| `success`, `warning`, `danger` (+ `-light`) | Status chips, errors, "needs attention" | Error text: `text-danger`. Chips: `bg-*-light text-*`. |
| `line` | All borders and hairlines | |
| `line-focus` | Hover border, secondary chart bars | |
| `footer-line` | Hairlines on dark panels | |

### Buttons

`bg-cta` / `hover:bg-cta-hover` / `text-cta-ink` is the primary button: near-black in light mode,
near-white in dark mode.

---

## 3. Typography

| Role | Font | Class |
|---|---|---|
| Headings, display, prices, big numbers | **Cabinet Grotesk** (500/700/800) | `font-heading` |
| Body, UI, buttons | **Satoshi** (400/500/700) | default `font-sans` |
| Eyebrows, indexes, dates, reg numbers, meta | System mono | `font-mono` |

### Type scale (use these exact recipes)

| Element | Classes |
|---|---|
| **H1 hero** (one per page) | `font-heading text-[clamp(2.6rem,6.6vw,5.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em] text-balance` |
| **H2 section** | `text-display-lg font-extrabold tracking-[-0.03em] text-balance` (via `SectionHeading`) |
| **Big CTA heading** | `font-heading text-[clamp(2.5rem,5.5vw,4.75rem)] font-extrabold leading-[0.98] tracking-[-0.04em]` |
| **Statement / pull text** | `font-heading text-2xl md:text-[2.25rem] font-bold leading-snug tracking-[-0.02em] text-pretty` |
| **H3 card / item title** | `font-heading text-2xl font-bold tracking-[-0.02em]` |
| **Small card title** | `font-heading text-[15px] font-bold tracking-tight` |
| **Body large** | `text-body-lg leading-relaxed text-ink-muted text-pretty` (hero uses `md:text-body-xl`) |
| **Body** | `text-[15px] leading-relaxed text-ink-muted` |
| **Eyebrow** | `font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle` |
| **Index number** | `font-mono text-[11px] text-ink-subtle` → rendered `String(i + 1).padStart(2, "0")` ("01") |
| **Big metric / price** | `font-heading font-extrabold tracking-[-0.03em … -0.045em] leading-none` |

**Rules**
- Tight negative tracking on all `font-heading` text. The bigger the text, the tighter the tracking.
- `text-balance` on headings, `text-pretty` on paragraphs.
- **Two-tone headings:** follow the main phrase with a softer second clause (`text-ink-subtle`
  or `text-footer-muted`), e.g. "Every car's journey, **on one line.**" For the hero only, the
  key phrase gets a solid highlight:
  `<span className="bg-highlight px-[0.06em] text-highlight-ink [box-decoration-break:clone]">`.
- Keep compound words together with a non-breaking hyphen (`used‑car`, U+2011) in `site.ts`.
- Labels are **sentence case** ("Mobile number"). Only mono eyebrows are uppercase.

---

## 4. Layout & spacing

### Container (`src/components/ui/container.tsx`)
- `size="default"` → `max-w-7xl`; `narrow` → `max-w-4xl`; `wide` → full-bleed with small gutters.
- Gutters: `px-5 sm:px-8 md:px-12 lg:px-12 xl:px-10` (20 → 32 → 48 → 40px). **Never override them
  smaller on tablet.**

### Section (`src/components/ui/section.tsx`)
- `variant`: `default` (canvas) · `inset` · `dark` (`bg-footer`) · `card` · `band` / `highlight` (legacy; avoid).
- `spacing`: `compact` · `default` (`py-20 md:py-28`) · `spacious` (`py-24 md:py-36`). Use `spacious` for major sections.
- Separate two same-color sections with `className="border-t border-line"`.

### Page rhythm
Alternate surfaces so no two neighbors look the same: `canvas` → `canvas + border-t` → `dark` →
`canvas` → `inset` → … and end with a framed dark CTA block and a light footer.
**Aim for about one dark section per three light ones.**

### Grids
- 12-column split: `grid gap-10 lg:grid-cols-12 lg:gap-16`. Common splits: 7/5, 6/5 with `lg:col-start-8`, 4/8.
- Headings sit **left-aligned** by default. Centered layouts are for the hero and short CTAs only.
- Section header → content gap: `mb-12 md:mb-20` (built into `SectionHeading`).

### Breakpoints
Mobile-first. Must look right at **360, 768, 1280+** with **no horizontal scroll**
(`document.documentElement.scrollWidth === innerWidth`).

---

## 5. Shape, borders, elevation

| Token | Use |
|---|---|
| `rounded-[1.75rem]` outer / `rounded-[1.35rem]` inner | **Framed panel** (the product "device" frame, see §6.4) |
| `rounded-[2rem]` | Full-width dark CTA block |
| `rounded-2xl` | Cards, inputs (`h-14`), buttons in forms, KPI tiles |
| `rounded-xl` | Icon tiles (`size-9` to `size-11`), small wells |
| `rounded-full` | Pills, chips, avatars, dots, marketing buttons |
| `border border-line` | Default edge for every card and input |
| `shadow-bento` | Subtle lift (pills, primary buttons, tenant chip) |
| `shadow-float` | Hero-level objects only (framed panels) |

**Prefer hairlines to shadows.** Lists use `border-t`/`border-b border-line` and grids use
`gap-px bg-line` so the gaps become 1px rules. Don't put heavy shadows on many small cards.

---

## 6. Component patterns

### 6.1 Section header: always use `SectionHeading`
```tsx
<SectionHeading
  index="03"                                   // two-digit, sequential down the page
  eyebrow={siteContent.sectionLabels.features}
  heading={features.heading}
  description={features.paragraph}             // sits beside the heading on lg ("split")
  // align="split" (default) | "left" | "center"; variant="default" | "dark"
/>
```
Renders `03 ── WHAT'S INSIDE` (mono eyebrow with a short rule), then an H2, then the description.

### 6.2 Numbered editorial list (pain points, differentiators)
```tsx
<ol className="border-b border-line">
  <li className="group grid grid-cols-[2.5rem_1fr] gap-4 border-t border-line py-7 sm:grid-cols-[4rem_1fr] md:py-9">
    <span className="pt-1.5 font-mono text-xs text-ink-subtle group-hover:text-accent">01</span>
    <p className="font-heading text-xl font-bold leading-snug tracking-[-0.015em] text-ink sm:text-2xl">…</p>
  </li>
</ol>
```

### 6.3 Spec-sheet grid (features, audiences)
A single rounded container whose 1px gaps become the dividers:
```tsx
<ul className="grid gap-px overflow-hidden rounded-[1.75rem] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
  <li className="group bg-canvas p-7 sm:p-9 hover:bg-card">
    {/* icon tile + mono index on one row, then H3 + body */}
  </li>
</ul>
```
Icon tile: `grid size-11 place-items-center rounded-xl border border-line bg-card`, with the icon at
`size-5 strokeWidth={1.75}` and `group-hover:border-accent group-hover:text-accent`.

### 6.4 Framed panel ("device frame") for product mocks, pricing, access model
```tsx
<div className="rounded-[1.75rem] border border-line bg-inset p-1.5 shadow-float sm:p-2">
  <div className="overflow-hidden rounded-[1.35rem] border border-line bg-card">
    {/* header row: mono label left, meta right, border-b border-line px-6 py-4 */}
  </div>
</div>
```

### 6.5 Dark panel
`bg-footer text-footer-ink` with `text-footer-muted` for secondary text and `border-footer-line`
hairlines. Use it for brand panels, the price block, the final CTA, and one "feature" card inside a
light grid (e.g. "Car journey" in the dashboard). Buttons on dark: `variant="onDark"` / `"onDarkSecondary"`.

### 6.6 Buttons (`src/components/ui/button.tsx`)
| Variant | When |
|---|---|
| `primary` | The one main action per view (`bg-cta`, pill) |
| `secondary` | Companion action (white pill, `border-line`) |
| `ghost` | Tertiary / toolbar |
| `onDark` / `onDarkSecondary` | On `bg-footer` panels |

Sizes `sm | md | lg`. For "Book a demo", always use `DemoButton` (it opens the portal modal).
WhatsApp buttons carry `/icons/whatsappIcon.png` with `alt=""`.
In-app form submit: full-width `h-14 rounded-2xl bg-cta text-cta-ink font-semibold`, with a trailing
`ArrowRight` that nudges on hover and a `Loader2 animate-spin` loading state with a verb ("Signing in…").

### 6.7 Form fields (see `login-form.tsx`)
- Label above: `text-sm font-medium text-ink`, linked with `htmlFor`/`id`.
- Field: `h-14 rounded-2xl border border-line bg-card px-4 text-base` (16px avoids iOS zoom).
- Focus: `focus-within:border-accent focus-within:ring-4 focus-within:ring-accent-light`.
- Error: border becomes `border-danger`; message `text-[13px] font-medium text-danger` with
  `aria-invalid` + `aria-describedby`.
- Prefix (e.g. `+91`): inside the field, separated by `border-r border-line`.
- Numeric input: sanitize to digits in `onChange`; use `inputMode="numeric"` and the right `autoComplete`.
- PINs/OTPs: one real `<input>` (opacity-0, covering the area) over N visual slots, never N separate inputs.

### 6.8 Chips, pills, badges
- Eyebrow pill (hero tagline): `rounded-full border border-line bg-card py-1.5 pl-2 pr-4 shadow-bento`
  with a dot in an `accent-light` circle.
- Meta badge ("Coming soon"): `rounded-full border border-line px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted`.
- Status chip: `rounded-full px-2 py-0.5 text-[10px] font-semibold` +
  booked `bg-highlight-light text-ink` · done `bg-success-light text-success` · pending `bg-warning-light text-warning`.
- Check bubble: `grid size-5 place-items-center rounded-full bg-accent-light text-accent` + `<Check className="size-3" strokeWidth={3}/>`.

### 6.9 Stat / KPI card (dashboard)
`rounded-2xl border border-line bg-card p-4`: label `text-xs text-ink-muted`, value
`font-heading text-[1.75rem] font-extrabold tracking-[-0.03em]`, note `text-[11px] text-ink-subtle`.
Emphasize **one** card with `bg-accent-light border-transparent`.

### 6.10 Charts (static illustrations)
Paired bars: primary `bg-ink`, secondary `bg-line-focus`. The **one** highlighted period uses `bg-accent`
/ `bg-accent-light`, with its value in mono above it. Dashed gridlines `border-dashed border-line`.
Donuts use SVG `stroke-dasharray`, colored in order `accent`, `ink`, `highlight`, with the total in the center.
Compute offsets up front; don't mutate variables during render (React compiler lint).

### 6.11 FAQ / accordion
Native `<details>`/`<summary>` (works without JS). Rows are separated by `border-b border-line`. The toggle
is a `size-8` round `+` that rotates 45° and fills `bg-cta` when open (`group-open:*`).

### 6.12 Modals
Render through `createPortal(…, document.body)`. Animated/transformed ancestors (e.g. `rise-in`) trap
`position: fixed` children. Lock body scroll, close on Escape, backdrop `bg-black/60 backdrop-blur-sm`.

---

## 7. The signature motif: one continuous line

| Need | Use |
|---|---|
| Decorative journey (brand panel, CTA) | `<JourneyLine />` from `src/components/ui/journey-line.tsx`; `tone="dark" \| "light"`, `showLabels` |
| Horizontal stage track in HTML | Base rail `h-px bg-line` (or `bg-footer-line`), progress rail `bg-accent` (`grow-x` or `JourneyReveal` scale-x), stops as dots |
| Steps (onboarding) | One rail through numbered dots: horizontal on `md+`, vertical on mobile |
| Odometer ticks | Thin 1px ticks, every 5th taller (`OdometerTicks` in login, hero tagline ticks, hero background lines) |

**Stop states (everywhere):** completed = `bg-accent` · **current = `bg-highlight`** (optionally with a
`motion-safe:animate-ping` halo) · pending = hollow `border-2 border-line bg-card` · final/goal
stage = `bg-highlight` + `text-highlight`. Dots get `ring-4 ring-card` (or `ring-footer`) so the rail
appears to pass behind them.

---

## 8. Motion

| Utility | Effect | Use |
|---|---|---|
| `rise-in` | 8px fade-up, 0.6s | Above-the-fold entrance; stagger with `[animation-delay:80ms]`, 160, 220… |
| `line-draw` | SVG stroke draws in (`pathLength={1}`) | JourneyLine |
| `grow-x` | Horizontal scale-in from left | Progress rails |
| `JourneyReveal` wrapper | Scroll-triggered reveal via `data-revealed` | Below-the-fold timelines |

**Rules**
- Every animation is `prefers-reduced-motion` safe (utilities are wrapped; use `motion-safe:` for others).
- Content must be visible without JS: only hide when `[data-mounted='true'][data-revealed='false']`.
- Hovers are small: color change, `-translate-x-0.5` arrows, a hairline growing. No bouncing, no parallax.

---

## 9. Dark mode

- Always build with tokens and dark mode comes for free. Test both (theme toggle in the nav).
- `bg-footer` panels stay dark in both themes. In dark mode, give them `border-footer-line` so they
  separate from the dark canvas.
- Icons and logos: the app icon (`/icons/icon-192.png`) works on both.

---

## 10. Accessibility (non-negotiable)

- Exactly **one `<h1>`** per page. Headings descend in order. Use landmarks: `header`, `main`, `section`, `footer`, `nav`.
- Contrast ≥ 4.5:1 for text (`ink-subtle` was tuned to pass on canvas, inset and card).
- Visible focus: the global `:focus-visible` outline uses accent. Don't remove it. Give links `rounded-*` so the outline is shaped.
- Decorative visuals (mocks, lines, ticks) get `aria-hidden="true"`, plus an `sr-only` caption when they convey a product.
- Icon-only buttons need `aria-label`. Toggles use `aria-pressed` / `aria-expanded`.
- Forms: real `<label>`s, `aria-invalid`, `aria-describedby` for errors, correct `autoComplete`.

---

## 11. Content & data rules

- **Landing copy lives in `src/content/site.ts`.** Components never hardcode marketing text, including
  labels like eyebrows (`sectionLabels`), chart titles, or chip text. Add a typed field instead.
- Pre-auth app pages (login) read brand from `src/config/brand.ts`, with local copy in a `COPY` const at the top of the file.
- **No invented facts.** Mock/sample data in product illustrations goes under a clearly named key
  (e.g. `hero.dashboard`) with a `caption` stating it is an illustration. Registration numbers use the placeholder `KL 00 XX 0000`.
- Unpublished content stays behind `flags` (`proofPublished`, `pricingMonthly`, …) and FAQ `published`.
- Currency: `formatINR()` gives `₹30,000`, never `₹30000` or `Rs.`
- Voice: plain, confident, specific to Indian pre-owned car showrooms. Short sentences. No hype words
  ("revolutionary", "zero limits", "AI-powered").

---

## 12. Gotchas (learned the hard way)

1. **Tailwind can't see interpolated classes.** `` `${VARIANT}:opacity-0` `` won't be generated. Write the full class literally.
2. **`ring-inset` is a utility**, not "ring colored inset". For an inset-colored ring use `shadow-[0_0_0_4px_var(--canvas-inset)]`.
3. **Transforms trap `fixed`.** Any ancestor with `transform`/animation breaks fixed overlays, so portal modals.
4. **`next/image` caches by URL.** After replacing a file in `public/` under the same name, clear `.next/**/cache/images` (or rename the file).
5. **Don't mutate variables during render** (React compiler). Precompute arrays such as donut offsets.
6. **Custom `max-w-8xl` doesn't exist** in Tailwind v4 defaults (`Container size="wide"` is effectively full-bleed).

---

## 13. Do / Don't

| Do | Don't |
|---|---|
| Numbered mono eyebrow + big left-aligned H2 | Centered heading + generic subtitle on every section |
| Hairline lists and `gap-px` grids | A wall of identical shadowed cards |
| One dark section for rhythm | Violet band backgrounds, gradients, blobs, glass |
| One highlighted item (yellow) per view | Yellow/green/red chips everywhere |
| The continuous line for any sequence | New decorative icons/illustrations for steps |
| Tokens (`bg-card`, `text-ink-muted`) | `#fff`, `bg-white`, `text-gray-500`, `bg-amber-500/10` |
| Real, sourced copy from `site.ts` | "Trusted by 500+ dealers", fake quotes, fake metrics |
| `DemoButton`, `SectionHeading`, `Section`, `Container` | Re-implementing those primitives inline |

---

## 14. Pre-merge UI checklist

- [ ] Only token utilities: no hex, no Tailwind palette colors.
- [ ] Copy comes from `site.ts` / `COPY`; no invented numbers or claims.
- [ ] Uses `Section` + `Container` + `SectionHeading` (with the next sequential `index`).
- [ ] Looks right at 360 / 768 / 1280, with no horizontal scroll.
- [ ] Light **and** dark mode checked.
- [ ] One `h1`, labelled controls, visible focus, contrast ≥ 4.5:1.
- [ ] Motion is reduced-motion safe; content is readable without JS.
- [ ] `npx tsc --noEmit` and `npx eslint <changed files>` pass.
