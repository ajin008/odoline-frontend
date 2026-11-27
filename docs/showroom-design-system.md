# Odoline Showroom Design System (In-App UI)

> **Source of truth for all inside-showroom screens (`(owner)` and `(staff)`).**
> Extends [docs/design-system.md](./design-system.md) (the landing page & brand system) into a
> consistent, operational workspace UI. Read this before building or refactoring any showroom page
> or component.

---

## 1. Scope & Guardrails

- **In scope:** All authenticated dealership routes under `src/app/(owner)/owner/**` and
  `src/app/(staff)/staff/**`, plus their shared layouts and feature components under
  `src/features/**`.
- **Out of scope (DO NOT MODIFY):**
  - Public landing page (`src/app/page.tsx`, `src/components/sections/*`, `src/content/site.ts`)
  - Auth / login pages (`src/app/(auth)/**`, `src/features/auth/**`)
  - Platform admin (`src/app/(platform)/platform/**`)
- **Token compatibility:** Reuse the exact CSS variables and Tailwind utilities already defined in
  `src/app/globals.css`. Do not rename or alter existing landing/login tokens.
- **Canonical visual reference:** `src/components/sections/HeroDashboard.tsx` (the landing page
  showroom illustration) + `docs/design-system.md`.

---

## 2. Core Principles

1. **Calm, trustworthy, operational.** Dealership owners and staff use this all day to track cars,
   rupees, and paperwork. Restraint beats decoration.
2. **Surface contrast over loud color fills.** The workspace sits on warm `bg-inset` so crisp
   `bg-card` surfaces lift cleanly via `border-line` hairlines—never walls of pastel blocks or
   heavy drop shadows.
3. **One focal point per view.** At most **one** emphasized KPI card (`bg-accent-light`), **one**
   primary CTA (`bg-cta`), and **one** dark feature card (`bg-footer`) per screen.
4. **One continuous line.** Use the odometer/timeline rail (`bg-accent` completed → `bg-highlight`
   current → hollow `border-line` pending) for every car lifecycle, booking stage, or multi-step flow.
5. **Plain dealership language.** Speak like a showroom owner, not a server console. Never use
   jargon like `"TERMINAL ACTIONS"`, `"TERMINAL ONLINE"`, or `"INTAKE SHORTCUT"`.
6. **Truthful UI & honest empty states.** Never fake metrics. When counts are `0` or lists are
   empty, show a calm, helpful empty state with a single clear next action.

---

## 3. Color & Surface Tokens

**Hard rule:** Use semantic token utilities only (`bg-card`, `text-ink-muted`, `border-line`, etc.).
**Never** use raw hex/rgb or Tailwind palette classes (`bg-slate-500`, `bg-emerald-50`,
`text-amber-600`, `bg-purple-600`). Everything must work automatically in both light and dark mode.

### Surfaces
| Token | Role inside the showroom app |
|---|---|
| `bg-footer` | Desktop sidebar (`aside`), optional single dark feature card (e.g., Car Journey / Capital highlight) |
| `bg-inset` | Main workspace background behind cards (warm `#f3f0ea` light / `#13121c` dark) |
| `bg-card` | Primary cards, tables, modals, drawers, inputs, top bar pills |
| `bg-canvas` | Subtle nested wells or secondary panel surfaces inside cards |
| `bg-elevated` | Popovers, dropdown menus, floating toolbars |

### Text
| Token | Role |
|---|---|
| `text-ink` | Page titles, card titles, primary values, table primary cells |
| `text-ink-muted` | Descriptions, secondary cells, form helper text, inactive icons |
| `text-ink-subtle` | Captions, timestamps, meta labels, mono eyebrows (still ≥ 4.5:1) |
| `text-footer-ink` / `text-footer-muted` | Primary and secondary text on `bg-footer` surfaces |
| `text-inverse` | Text on solid `bg-accent` fills (avatars, progress dots) |

### Accents & Semantic States
| Token | Usage rules |
|---|---|
| `bg-cta` / `hover:bg-cta-hover` / `text-cta-ink` | **Primary action buttons** (near-black in light, near-white in dark). Never use solid violet for primary buttons. |
| `accent` (`#6c4dff`) | Brand markers, focus rings, active chart highlight, completed journey stages, links. Use sparingly—never as a full-width nav pill or large card fill. |
| `accent-light` | Tinted fill for the **single** emphasized KPI card, subtle active badges, check bubbles. |
| `highlight` (`#ffd34d`) + `text-highlight-ink` | **"Current / active" dot** in sidebar nav, current journey stage, high-priority active pill. Max 1–2 uses per screen. |
| `highlight-light` + `text-ink` | Soft yellow status chip (`Booked`, `In progress`). |
| `success` / `success-light` | `Delivered`, `Completed`, `Verified`, `Present`, positive margin. |
| `warning` / `warning-light` | `Docs pending`, `Follow-up due`, `Refurbishment`, `Aging`. |
| `danger` / `danger-light` | Overdue alerts, `Aging > 60 days`, destructive actions, form errors. |
| `border-line` / `border-line-focus` | Default 1px hairlines and hover/focus borders. |
| `border-footer-line` | Hairlines & active nav background on `bg-footer` panels. |

---

## 4. App Shell Specification

Combines the warm framed SaaS shell with the login & landing page visual DNA (`bg-canvas` outer
frame, `bg-footer` sidebar with odometer ticks, and crisp `bg-card` workspace panel).

### Desktop (`md+`)
- **Outer wrapper:** `flex h-[100dvh] max-h-[100dvh] gap-3 overflow-hidden bg-canvas p-0 md:p-3 text-ink antialiased`
- **Sidebar (`OwnerSidebar` / `StaffSidebar`):**
  - Width `w-[236px] shrink-0 rounded-2xl border border-footer-line bg-footer text-footer-ink shadow-bento`
  - **Top motif:** Subtle odometer tick strip along the top edge (matching `login-form.tsx`).
  - **Brand header:** App icon (`/icons/icon-192.png`, `size-7 rounded-lg`) + `Odoline` (`font-heading text-[17px] font-extrabold tracking-tight`) + mono role label.
  - **Nav items (preserve full list order — never move Settings away from muscle memory):**
    - Active: crisp high-contrast `bg-footer-ink font-bold text-footer shadow-bento` pill (matches `onDark` buttons in `docs/design-system.md`).
    - Inactive: `font-medium text-footer-muted hover:bg-footer-line hover:text-footer-ink`.
    - Optional count badge: `font-mono text-[10px] font-bold tabular-nums rounded-full`.
  - **Footer context:** Compact showroom live pill (`size-2 rounded-full bg-success` + `Main Showroom` + company name). No `"Terminal Online"` jargon.
- **Right workspace panel:** `flex h-full min-w-0 flex-1 flex-col overflow-hidden md:rounded-2xl md:border border-line bg-card md:shadow-bento`
  - **Top bar (`OwnerNavbar` / `StaffNavbar`):**
    - `sticky top-0 z-30 h-15 border-b border-line bg-card/90 backdrop-blur-md px-4 sm:px-6 lg:px-7`.
    - Left: Greeting + mono date on Dashboard, or `Dashboard › Section` breadcrumb on subpages.
    - Right: 1-click `<ThemeToggle />` (from `login-form.tsx`) + `<UserMenu />` pill.
  - **Scrollable main area:** `flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5 lg:px-7 pb-28 md:pb-8`

### Mobile (`< md`)
- No horizontal scroll at `360px`.
- Top bar shows brand/page title + primary contextual action or user menu.
- Bottom navigation bar (`OwnerBottomTabs` / `StaffBottomTabs`): `bg-card/95 backdrop-blur-md border-t border-line` with clean icon + label; active item uses `text-ink` with a small `bg-accent` or `bg-highlight` indicator dot.

---

## 5. Typography & Formatting

| Role | Classes |
|---|---|
| **Page H1** (exactly one per page) | `font-heading text-xl sm:text-2xl font-extrabold tracking-[-0.025em] text-ink` |
| **Section / Card title** | `font-heading text-[15px] font-bold tracking-tight text-ink` |
| **Big KPI value** | `font-heading text-2xl sm:text-[1.75rem] font-extrabold leading-none tracking-[-0.03em] tabular-nums text-ink` |
| **Sub-metric / table amount** | `font-heading text-base font-bold tracking-tight tabular-nums text-ink` |
| **Eyebrow / overline** | `font-mono text-[11px] uppercase tracking-[0.16em] text-ink-subtle` |
| **Body / table cell** | `text-[13px] sm:text-sm text-ink` (secondary: `text-ink-muted`) |
| **Meta / caption** | `text-xs text-ink-subtle` |
| **Reg. no., dates, IDs, counts** | `font-mono text-xs tabular-nums` |

### Formatting Rules
- **Currency (INR):** Always format with Indian grouping (`₹30,000`, `₹4,85,000`, `₹0`). Use `tabular-nums` on every figure and column.
- **Casing:** Sentence case for headings, labels, buttons, and table headers (`Add new car`, `Total stock`, `Docs pending`). Only `font-mono` eyebrows and reg. numbers (`KL 07 AB 1234`) are uppercase.

---

## 6. Showroom Component Patterns

### 6.1 Page Header & Action Bar
- Left: Page title (`h1`) + 1-line subtitle or date (`text-xs text-ink-subtle`).
- Right: Max **1 primary CTA** (`bg-cta text-cta-ink rounded-full px-4 py-2 text-xs sm:text-sm font-semibold`) + optional secondary outline button (`bg-card border border-line text-ink rounded-full`).
- Avoid full-width banner cards just to hold a single "Add" button unless it's an explicit empty-state onboarding prompt.

### 6.2 KPI Metric Cards
- Container: `rounded-2xl border border-line bg-card p-4 sm:p-5 transition-colors hover:border-line-focus`
- Emphasize **only the first / primary KPI** with `border-transparent bg-accent-light`.
- Structure:
  1. Top row: label (`text-xs font-medium text-ink-muted`) + optional subtle icon or `ArrowUpRight` (`size-4 text-ink-subtle`).
  2. Middle: big value (`font-heading text-2xl sm:text-[1.75rem] font-extrabold tracking-[-0.03em] tabular-nums text-ink`).
  3. Bottom: concise context note (`text-[11px] text-ink-subtle`, or `font-semibold text-warning` / `text-danger` only when action is needed).
- **No** multi-colored pastel icon boxes on every card.

### 6.3 Summary / Spec-Sheet Strips (e.g. Capital Overview)
- Instead of 3 loud colored rectangles (orange / blue / green), use either:
  - A hairline `gap-px overflow-hidden rounded-xl border border-line bg-line grid sm:grid-cols-3` where each cell is `bg-canvas p-4`, **or**
  - Clean `bg-inset/60 rounded-xl border border-line p-4` tiles where only the delta/margin uses `text-success` or `text-danger`.
- Keep charts minimal: bars in `bg-ink` + `bg-line-focus`, with at most one highlighted bar in `bg-accent` and dashed `border-line` gridlines.

### 6.4 Lists & Data Tables
- Wrap tables in `rounded-2xl border border-line bg-card overflow-hidden`.
- Header row: `border-b border-line bg-canvas/60 text-left font-mono text-[11px] uppercase tracking-[0.12em] text-ink-subtle`.
- Body rows: `divide-y divide-line`; hover `hover:bg-inset/50 transition-colors`.
- Mobile (`< md`): collapse dense tables into stacked hairline list rows (matching `ActivityCard` in `HeroDashboard.tsx`) so there is never awkward horizontal overflow.

### 6.5 Status Chips & Badges
- Shape: `inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold`
- Mapping:
  - **Ready / Available / In stock:** `bg-accent-light text-accent`
  - **Booked / Active / In progress:** `bg-highlight-light text-ink`
  - **Delivered / Paid / Verified:** `bg-success-light text-success`
  - **Docs pending / Refurb / Follow-up:** `bg-warning-light text-warning`
  - **Aging / Overdue / Cancelled:** `bg-danger-light text-danger`
  - **Neutral / Draft:** `bg-inset text-ink-muted`

### 6.6 Buttons & Segmented Controls
- **Primary:** `inline-flex items-center justify-center gap-2 rounded-full bg-cta px-4 py-2 text-sm font-semibold text-cta-ink shadow-bento transition hover:bg-cta-hover active:scale-[0.98]`
- **Secondary:** `inline-flex items-center justify-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm font-semibold text-ink transition hover:border-line-focus`
- **Ghost / Toolbar:** `inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-ink-muted hover:bg-inset hover:text-ink`
- **Destructive:** `rounded-full bg-danger-light text-danger hover:bg-danger hover:text-inverse`
- **Segmented control (filters / date range):** `inline-flex rounded-full border border-line bg-card p-1`, active item `bg-cta text-cta-ink rounded-full px-3 py-1 text-xs font-semibold`, inactive `text-ink-subtle hover:text-ink`.

### 6.7 Forms, Inputs, Modals & Drawers
- Inputs: `h-11 rounded-xl border border-line bg-card px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent-light` (use `text-base` / 16px on mobile to prevent iOS zoom).
- Labels: `text-xs font-medium text-ink` above the field, linked via `htmlFor`/`id`.
- Errors: `border-danger` on input + `text-xs font-medium text-danger` below.
- Modals & Drawers: render via portal when inside animated containers; backdrop `bg-black/50 backdrop-blur-xs`; surface `rounded-2xl border border-line bg-card shadow-float`; close on `Escape`.

### 6.8 Car Journey Line (Signature Motif)
- Horizontal track: `h-0.5` rail (`bg-accent` for completed segments, `bg-line` or `bg-footer-line` for remaining).
- Stage dots:
  - Completed: `size-2.5 rounded-full bg-accent`
  - Current: `size-3 rounded-full bg-highlight ring-4 ring-highlight/25`
  - Pending: `size-2.5 rounded-full border-2 border-line bg-card` (or `border-footer-muted` on dark cards)

### 6.9 Empty & Loading States
- **Empty state:** Centered or left-aligned inside the card (`py-8`), subtle icon in `size-10 rounded-xl bg-inset text-ink-muted`, concise title (`text-sm font-semibold text-ink`), 1-line explanation (`text-xs text-ink-subtle`), and optional single CTA (`bg-cta` or `secondary`).
- **Loading state:** Skeleton blocks using `animate-pulse rounded-xl bg-inset` matching the exact card/row geometry—no jarring layout shift.

---

## 7. Copy & Voice Guide

| Avoid (old jargon) | Prefer (plain dealership language) |
|---|---|
| `TERMINAL ACTIONS` / `INTAKE SHORTCUT` | Remove eyebrow or use `Quick action` |
| `TERMINAL ONLINE` | Branch name or remove entirely |
| `Start Intake ↗` | `Add car` or `Add stock` |
| `Attention & Risks` / `Risk Status: Optimal` | `Needs attention` / `All clear` |
| `FINANCIAL SPREAD` | `Capital breakdown` |
| `0 ALERTS` (loud red badge when zero) | `All clear` (subtle neutral/success pill) |

---

## 8. Refactoring Order & Verification Checklist

Refactor screens one by one in this order so shared shell & primitives stabilize first:
1. **Owner Shell** (`owner-shell`, `owner-sidebar`, `owner-navbar`, `owner-bottom-tabs`)
2. **Owner Dashboard** (`DashboardPage` + its widgets)
3. **Owner Inventory & Cars** (`inventory`, `cars`)
4. **Owner CRM, Bookings & Sales** (`crm`, `booking`, `sales`)
5. **Owner Team & Settings** (`team`, `settings`)
6. **Staff Shell & Staff Screens** (`staff-shell`, `dashboard`, `stock`, `leads`, `follow-ups`, `booking`, `setting`)

### Pre-merge check for every refactored screen
- [ ] Only token utilities used (zero raw hex, zero Tailwind palette classes).
- [ ] Landing page, login, and `/platform` untouched.
- [ ] Plain dealership copy (no "terminal" jargon, `₹` formatted with Indian grouping).
- [ ] Verified in both **light** and **dark** mode.
- [ ] Verified at **360px**, **768px**, and **1280px+** with zero horizontal scroll.
- [ ] Accessible: one `<h1>`, labelled inputs, visible focus rings, contrast ≥ 4.5:1.
- [ ] `npx tsc --noEmit` and `npx eslint <changed files>` pass cleanly.
