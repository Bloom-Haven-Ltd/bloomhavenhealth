# Bloom Haven Health — Design System

> Phase 2 deliverable. Living document; update alongside `src/styles/tokens.css`.

---

## 1. Principles

| Priority | Statement |
|----------|-----------|
| Trust before decoration | Visual choices must inspire confidence, not impress with complexity. |
| Human before clinical | Warm typography, natural language, inclusive imagery. |
| Simple before clever | Fewest moving parts that solve the problem. |
| Mobile first | 320 px baseline; progressive enhancement. |
| Inclusive by default | WCAG 2.2 AA is the floor, not the stretch goal. |

---

## 2. Design Tokens

All tokens live in `src/styles/tokens.css` (the single source of truth) and are
imported via `globals.css`. Utilities in `src/styles/utilities.css` extend, but
never duplicate, those values.

### 2.1 Colour

| Role | Token | Hex / alias | Contrast note |
|------|-------|-------------|---------------|
| Primary | `--color-primary` | teal-500 #008080 | 4.77:1 vs white (AA large) |
| Primary hover | `--color-primary-hover` | teal-600 | |
| Primary soft | `--color-primary-soft` | teal-50 | 5.2:1 for text-brand on this bg |
| Secondary | `--color-secondary` | amber-400 #FDA521 | 1.98 vs white — **never** pair white text |
| Secondary contrast | `--color-secondary-contrast` | amber-900 #5c360d | 5.3:1 on secondary bg |
| Highlight (amber text) | `--color-highlight` | amber-700 #9c5a0c | 5.41:1 on white |
| Text primary | `--color-text-primary` | ink-800 | ~16:1 |
| Text secondary | `--color-text-secondary` | ink-600 | ~7:1 |
| Success | `--color-success` | #1f7a4d | |
| Error | `--color-error` | #b3261e | |
| Focus ring | `--color-focus` | teal-600 | |

Healthcare category tints are managed via `src/components/services/theme.ts` —
**never** dynamic class interpolation (`bg-${color}`).

### 2.2 Typography

Loaded families (via `next/font/google`):

* **Headline** — Bricolage Grotesque, weights 500–800, `--font-headline`
* **Body** — Plus Jakarta Sans, weights 400–700, `--font-body`

Scale (fluid `clamp()`, mobile-first):

| Level | Token | Use |
|-------|-------|-----|
| Display | `--text-display` | Hero H1 |
| H1 | `--text-h1` | Page titles |
| H2 | `--text-h2` | Section headings |
| H3 | `--text-h3` | Sub-sections |
| H4 | `--text-h4` | Card titles |
| Body Lg | `--text-body-lg` | Lead paragraphs |
| Body | `--text-body` | Default paragraphs |
| Body Sm | `--text-body-sm` | Captions in cards |
| Caption | `--text-caption` | Meta / labels |
| Label | `--text-label` | Form labels, nav |

### 2.3 Spacing (4 px base)

Semantic aliases: `--spacing-gutter` (16 px), `-tight` (8), `-snug` (12),
`-card` (24), `-block` (32), `-stack` (40), `-section` (96).

### 2.4 Radius

`--radius-xs` (4) through `--radius-3xl` (24). Moderate, not inflated.
Buttons are pill (`rounded-full`); cards `rounded-xl`; inputs `rounded-md`.

### 2.5 Elevation

| Level | Token |
|-------|-------|
| None | `--shadow-none` |
| Subtle | `--shadow-subtle` |
| Card | `--shadow-card` |
| Floating | `--shadow-floating` |
| Modal | `--shadow-modal` |

### 2.6 Container

`--container-page` (80rem), `--container-prose` (46rem), `--container-narrow` (40rem).

### 2.7 Breakpoints (inherited from Tailwind)

| Name | Min-width |
|------|-----------|
| sm | 640 px |
| md | 768 px |
| lg | 1024 px |
| xl | 1280 px |
| 2xl | 1536 px |

---

## 3. Component Inventory

| Component | Location | Key props |
|-----------|----------|-----------|
| Button | `src/components/ui/Button.tsx` | `variant`, `size`, `asChild`, `isLoading`, `fullWidth` |
| Card | `src/components/ui/Card.tsx` | `variant` (6), `asChild`, `unpadded` |
| Badge | `src/components/ui/Badge.tsx` | `variant` (10), `size` |
| Alert | `src/components/ui/Alert.tsx` | `tone` (6), `title`, `assertive` |
| Accordion | `src/components/ui/Accordion.tsx` | `multiple`, `defaultValue` |
| Link / AppLink / ExternalLink | `src/components/ui/Link.tsx` | `variant` (4), `notice` |
| Form primitives | `src/components/ui/form.tsx` | `FormField`, `Input`, `Textarea`, `Select`, `Checkbox`, `RadioGroup`, `Fieldset` |
| Skeleton | `src/components/ui/Skeleton.tsx` | `className` (size + shape) |
| SectionHeading | `src/components/ui/SectionHeading.tsx` | `title`, `description`, `eyebrow` |
| Trust components | `src/components/ui/Trust.tsx` | `TrustBadge`, `StatusPill`, `HealthcareDisclaimer` |
| AppStoreButtons | `src/components/app/AppStoreButtons.tsx` | `app` (patient/partner), `size`, `layout`, `placement`, `showNotes` |
| AppAvailability | `src/components/app/AppAvailability.tsx` | `availability`, `storeName` — the only status vocabulary |
| QRCodeCard | `src/components/app/QRCodeCard.tsx` | `app`, `platform`, `origin`, `size` |
| AppCTA / AppDownloadLink | `src/components/app/AppCTA.tsx` | `app`, `title`, `description`, `placement` (all required) |
| ServiceCard / ServiceIcon | `src/components/services/ServiceCard.tsx` | Category-themed |
| Article / ArticleCard | `src/components/resources/Article.tsx` | `layout` (tile/list) |
| Header | `src/components/layout/Header.tsx` | Accessible mobile menu |
| Footer | `src/components/layout/Footer.tsx` | Server component, 5 columns |
| ContactForm | `src/components/forms/ContactForm.tsx` | Client component, validated |

---

## 4. Icon System

* **UI glyphs:** `react-icons/hi2` (Heroicons v2 outline set), stroke-width 1.5 default.
* **Brand marks:** `react-icons/fa6` (Font Awesome 6 brands) — social icons only.
* **Banned:** Hand-rolled SVGs; `react-icons/hi` (v1).

---

## 5. Accessibility

* WCAG 2.2 AA minimum for text contrast (4.5:1 body, 3:1 large text).
* Single focus system: `:focus-visible` outline 2px offset-2 teal-600.
* Skip-to-content link (`.skip-link`) in layout.
* `<main id="main-content">` landmark.
* Accordion: WAI-ARIA disclosure pattern (`aria-expanded`, `aria-controls`).
* Mobile menu: `role="dialog"`, `aria-modal`, Escape closes, focus trap.
* Form: real labels, `aria-describedby`, `aria-invalid`, errors text + colour.
* Status colour is never the only signal — paired with icon/text.

---

## 6. Motion

* Provider: `MotionProvider` (`MotionConfig reducedMotion="user"`).
* Transitions: fast (150 ms), normal (250 ms), slow (400 ms); `--ease-standard`,
  `--ease-entrance`, `--ease-exit`.
* `prefers-reduced-motion` disables all non-essential animation via CSS base layer.
* Micro-interactions: `active:translate-y-px`, `hover:` colour shifts.

---

## 7. Forms

Rules enforced by the `form.tsx` primitives:

1. Every control is labelled by a real `<label htmlFor>`.
2. Placeholder never acts as label.
3. Controls ≥ 44 px tall.
4. Visible border in every state (no `border-transparent` + `outline-none`).
5. Errors are text, linked via `aria-describedby`, paired with `aria-invalid`.
6. Status colour never the only signal.

---

## 8. Engineering Constraints

* Server Components by default. Client boundary (`"use client"`) only where
  interactivity demands it (Header, forms, accordion state, motion).
* No `any` types.
* No dynamic Tailwind class interpolation.
* `tailwind.config.ts` deleted — tokens in CSS.
* Single icon family per context (hi2 for UI; fa6 for brands only).
* Store URLs, email addresses, social handles in one config file (`src/lib/site.ts`).

---

## 9. Claims & Verification

Trust components (`TrustBadge`, `HealthcareDisclaimer`, etc.) render only the
copy passed to them. They do not invent claims. Pages that previously displayed
unverified assertions (HIPAA compliance, AES-256, specific crisis-line numbers,
user counts) have been either removed or tagged with `TODO(verify)` comments.
Before launch, legal and engineering must confirm every remaining factual claim.

---

## 10. Dev-only Showcase

`/design-system` renders all primitives. Protected by:

* `metadata.robots = "noindex, nofollow"`
* `notFound()` in production builds

---

## 11. File Map

```
src/
  styles/
    tokens.css        ← all design tokens (@theme)
    utilities.css     ← @utility extensions
  app/
    globals.css       ← 3-line entry (tailwind + tokens + utilities)
    layout.tsx        ← fonts, providers, skip-link
    design-system/    ← dev showcase
  components/
    ui/              ← primitives
    forms/           ← page-level composites
    services/        ← service-themed components
    resources/       ← article-themed components
    layout/          ← Header, Footer
    sections/        ← page section composites
    providers/       ← MotionProvider
  lib/
    site.ts          ← brand config (URLs, emails, socials)
    utils.ts         ← cn() helper
```
