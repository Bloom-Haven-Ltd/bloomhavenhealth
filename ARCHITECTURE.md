# Architecture — Bloom Haven Health Public Website

Last reviewed: Phase 8 (contact, FAQ and public lead capture).

## 1. What this project is

The **public-facing marketing, education, brand, and app-acquisition website** for
Bloom Haven Health. It is a Next.js (App Router) site whose pages all render as
static content at build time, with two narrow on-demand route handlers that accept
public form submissions (§4, `docs/LEAD_CAPTURE.md`).

Visitors come here to understand the organisation, read health education, build
trust, get answers, send an enquiry, and download the mobile apps.

## 2. What this project is not

This repository does **not** operate Bloom Haven Health. It contains no:

- admin authentication, sessions, tokens, or route guards
- dashboards, tables, or operational interfaces
- patient, provider, appointment, payment, wallet, or clinical-record management
- audit-log or administrative analytics
- Firebase / Firestore client SDK usage
- backend API calls from the browser (the public capture endpoint is called by our
  own server, never by a bundle — see §4 and §9)

If a feature requires any of the above, it belongs in the Admin Dashboard, the
Flutter apps, or the FastAPI backend — not here.

> Guiding principle: **the public website should know about Bloom Haven Health,
> but it should not operate Bloom Haven Health.**

## 3. Product ecosystem

```text
Bloom Haven Health
│
├── Public Website        ← this repository (Next.js, prerendered + 2 POST handlers)
├── Patient App           ← Flutter (bloomhealth/)
├── Partner App           ← Flutter (bloom-partner/)
├── Admin Dashboard       ← separate web application (bloomdashboard/) — hosts the inquiry inbox
└── Backend               ← FastAPI (bloom-backend/) — owns `public_inquiries`
```

## 4. External systems and integrations

The site is self-contained for **content**. It has exactly one outbound
integration, and it runs server-to-server:

| Concern | Status |
| --- | --- |
| Backend API | Called **only** by our own Route Handlers: `POST {BLOOM_API_BASE_URL}/public/inquiries`. The browser never contacts `bloom-backend`, and no CORS entry point is opened for the marketing origin. |
| Contact / enquiry | The forms submit to `POST /api/contact` and `POST /api/partner-inquiry` in this app. `mailto:` renders only when a verified address is configured (`docs/CONTACT.md`). |
| Newsletter | Does not exist. No mail transport, subscriber store, opt-in or unsubscribe exists anywhere in the organisation, so no form is rendered (`docs/LEAD_CAPTURE.md`). |
| Firebase | Removed in Phase 1 (was unused legacy for admin auth). |
| Analytics | `window.dataLayer` events only (`src/lib/analytics.ts`) — no third-party script is loaded by this site, so events are inert until a tag manager is configured. They never carry a field value, a search phrase or a hashed identifier. Privacy rules in `docs/RESOURCES.md`, `docs/APP_DOWNLOAD.md`, `docs/CONTACT.md`. |
| App store links | Centralised in `src/content/apps.ts`, per-platform and per-environment. No fallback URLs: an unset listing renders an honest "Coming soon" state (`docs/APP_DOWNLOAD.md`). |

The integration is deliberately narrow, in line with the earlier rule that this
repository must never gain an authenticated client: one unauthenticated public
capture endpoint, reached through our own handler, with base-URL handling, an
eight-second timeout, and normalised non-leaky errors. No other backend endpoint is
called, read or enumerated from this codebase.

## 5. Source layout

```text
src/
├── app/                       # public route tree (App Router)
│   ├── layout.tsx             # root layout: Header + main + Footer only
│   ├── page.tsx               # /
│   ├── about/  services/[slug]/  resources/[slug]/  partners/  contact/
│   ├── faq/  myths-vs-facts/  get-the-app/  privacy/  design-system/
│   ├── api/contact/  api/partner-inquiry/   # POST-only form endpoints, Node runtime
│   ├── sitemap.ts  robots.ts  # published content only
│   ├── globals.css            # Tailwind v4 tokens + utilities
│   └── favicon.ico
├── components/
│   ├── layout/                # Header, Footer (public navigation)
│   ├── sections/              # homepage sections, all model-driven
│   ├── services/              # service UI + static icon/colour theme + TrackedLink
│   ├── resources/             # library, cards, article renderer, TOC, share
│   ├── app/                   # app discovery & download (patient + partner, availability-aware)
│   ├── about/                 # team card
│   ├── forms/                 # ContactForm, PartnerInquiryForm + field primitives
│   ├── contact/               # EmergencyNotice, page-view beacon
│   ├── faq/                   # FaqExplorer — the interactive leaf over prerendered answers
│   └── ui/                    # Button, Card, Alert, Badge, Breadcrumbs, Skeleton…
├── content/
│   ├── services.ts            # service catalogue (+ relatedResourceSlugs)
│   ├── resources.ts           # health education, taxonomy, disclaimer copy
│   ├── apps.ts                # the two mobile products: capabilities, availability, store URLs
│   ├── contact.ts             # verified channels, topics, limits, guidance, emergency copy
│   ├── faq.ts                 # the FAQ library — every answer carries its `source`
│   ├── partnership.ts         # organisation types, interests, lead-not-application notice
│   └── about.ts               # institutional / trust copy
├── lib/
│   ├── site.ts                # public brand/config constants (NEXT_PUBLIC_*)
│   ├── analytics.ts           # dataLayer events, privacy rules
│   ├── inquiry/               # schema.ts (shared zod), server.ts (pipeline), useInquirySubmit.ts
│   └── utils.ts               # cn(), formatDate(), slugify()
└── proxy.ts                   # security headers only
```

Content modules are the single source of truth for their domain: a route reads
the model instead of holding copy, which is what keeps the homepage, hubs, detail
pages, SEO, structured data, sitemap and analytics from drifting apart.
See `docs/SERVICES.md`, `docs/RESOURCES.md`, `docs/ABOUT_AND_TRUST.md`,
`docs/APP_DOWNLOAD.md`, `docs/CONTACT.md`, `docs/FAQ.md`, `docs/LEAD_CAPTURE.md`.

Legacy orphaned homepage sections (`Features`, `ProblemSolution`, `AreasOfCare`,
`LogoCloud`, `CTASection`, `TrustPrivacy`) were deleted rather than left carrying
pre-governance marketing claims that no content supports; the live homepage
reads from the content models instead.

Empty legacy directories (`components/auth`, `components/providers`,
`lib/services`, `lib/firebase`, `types/`) were emptied in Phase 1; they are not
tracked by git and disappear on a fresh clone.

`src/types/` was removed with the admin domain models. Public content types that
become necessary are declared next to the feature that owns them — `HealthResource`
lives in `src/content/resources.ts`, `HealthService` in `src/content/services.ts` —
and are reintroduced under `src/types/` only when genuinely shared.

## 6. Rendering model

- Every page is generated ahead of time: `○` prerendered static pages, `●`
  statically generated detail pages from `generateStaticParams()` (services and
  published resources). The only `ƒ` routes are the two POST form handlers —
  there are no dynamic *page* routes.
- Client components are used only where interaction or animation requires them
  (`"use client"` on Header, Footer, and the interactive leaves — search/filter,
  cards that report clicks, share controls, the two forms, `FaqExplorer`). The
  `/resources` library is wrapped in `<Suspense>` so the hub still prerenders
  statically. They hold local UI state only — no global store, no provider tree.
- `/contact`, `/partners` and `/faq` stay Server Components. That is not stylistic:
  a help page or an enquiry page that only exists after hydration fails a crawler
  and a visitor on a slow connection. Interactivity is pushed into a leaf, and the
  whole answer set / form shell is in the first HTML response.
- **A tracked navigation link is a client leaf (`TrackedLink`), never an `onClick`
  prop passed from a Server Component into `<Link>` or `<a>`.** Passing a function
  across the boundary is a build error by design; the leaf keeps the page
  prerendered. A page-view event uses a beacon component that renders nothing.
- Interactive URL state avoids `useSearchParams()` — that hook opts the route into
  client rendering and strips content out of the prerendered HTML. `/faq` reads
  location through `useSyncExternalStore` over `popstate` and writes it with
  `history.replaceState`.
- The root layout wraps no providers. Adding a global client provider needs a
  written justification in this file.

## 7. Proxy (`src/proxy.ts`)

Runs on page and bundled-asset requests and sets four baseline response headers:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy`: denies camera, microphone, geolocation, interest-cohort

It inspects no cookies, no tokens, and no user data. Anything beyond header
hardening (CSP, redirects, canonical URL handling) is deliberately deferred to
the performance/security phase because a strict CSP interacts with inline
styles emitted by animation libraries.

## 8. Data boundary

The website may handle: public content, public service information, public
resources, public contact links, app download links, and (later) marketing
analytics.

The website must never hold: patient identities, health records, appointments,
provider schedules, clinical notes, payments, wallets, internal transactions,
partner operations, or administrative audit data — not in code, not in local
storage, not in environment variables.

**One narrow, transient exception exists: a submitted inquiry.** A name, email,
optional phone/organisation, the message text and the site path travel through our
own route handler to `bloom-backend`, which writes them to `public_inquiries`. The
site stores nothing: no database, no cookie, no `localStorage`, no log of the
content. It is a courier, not a custodian.

The boundary is enforced structurally, not by convention: no form field can hold a
condition, symptom, medication, diagnosis, date of birth, identifier or credential;
the topic taxonomy has no clinical option; the message field carries an explicit
warning that this is not a clinical record; and there is no file upload. An inquiry
is a **lead**, and a lead is never a patient, a provider account, an appointment or
a case — those live in other systems, reachable only through their own apps.

## 9. Security rules

1. No secrets in this repository. `.env*` is gitignored except `.env.example`;
   service-account JSON filenames are explicitly ignored.
2. `NEXT_PUBLIC_*` values are read for the browser in `src/lib/site.ts` (and
   `src/content/apps.ts` / `src/content/contact.ts`, which follow the same rule).
   Two **server-only** variables are read nowhere else but inside a Route Handler:
   `BLOOM_API_BASE_URL` and `BLOOM_INQUIRY_INGEST_TOKEN` in `src/lib/inquiry/server.ts`.
   Neither has a `NEXT_PUBLIC_` prefix, so neither can reach a bundle; `server.ts`
   must never be imported by client code — `useInquirySubmit.ts` imports only its
   *type*, which is erased at compile time.
3. Client code must never call internal or administrative endpoints. Public forms
   call our own `/api/*` handlers; those call the backend.
4. Errors surfaced to visitors must be copy, not stack traces, backend paths, or
   provider messages.
5. Anything authentication-related in this repository is a defect unless this
   file says otherwise. (The inquiry ingest token is a shared secret between two
   servers, not a user-facing authentication mechanism.)
6. Untrusted text is never concatenated into HTML, a header, a mail body or a log
   line. CR/LF and control characters are rejected at validation, and log lines
   carry a category or a record id — never a submitted value.
7. Data-collection copy is generated, not retyped. `/privacy`, `/contact` and
   `/partners` all render `DATA_COLLECTED` from `src/content/contact.ts`, and
   `tests/privacy-disclosure.test.ts` asserts that list still covers every field the
   Zod schemas persist. A new form field therefore has to be disclosed in the same
   change or a test fails (§72).

## 10. Configuration

`next.config.ts` holds image policy only:

- `images.qualities: [75, 100]` — 100 is required by `PhoneMockup`
- `images.remotePatterns` — currently only `images.unsplash.com`
- Local `/assets/...` images are first-party static files

## 11. Quality gates

```bash
npm run lint        # eslint (next core-web-vitals + typescript)
npm run typecheck   # tsc --noEmit
npm run test        # vitest — content integrity, inquiry schema, API pipeline,
                    # privacy-disclosure invariants
npm run build       # production build, prerenders all pages
```

The build output is part of the check: `/contact`, `/faq`, `/partners` and `/privacy`
must still be `○`. A page that silently becomes `ƒ` has lost its prerendered content,
which is a regression in accessibility and indexability rather than a perf detail.

Backend contract tests for the same pipeline live in
`bloom-backend/tests/test_public_inquiries.py`.

## 12. Styling invariants

Two of these failure modes are silent, so they are rules rather than
observations.

1. **A class whose token does not exist produces no CSS at all.** Tailwind v4
   generates utilities from `@theme` keys in `src/styles/tokens.css`; there is no
   `--color-danger` and no `--color-warning-subtle`, so `text-danger` and
   `bg-warning-subtle` are dropped in silence. `EmergencyNotice` carried the error
   panel on `danger` tokens for its whole life and rendered as an unstyled grey
   card. Check a token exists before using it, and use `error` / `warning` /
   `success` / `info` with `-soft` for surfaces.
2. **`cn()` has to know this project's type scale.** Every semantic text step
   (`text-body-sm`, `text-h4`, `text-label`) shares the `text-` prefix with the
   colour utilities, and tailwind-merge's default config only recognises t-shirt
   sizes as `font-size`. Without `TEXT_SCALE` in `src/lib/utils.ts`, merging
   `text-primary-contrast` with `text-body-sm` deletes the colour: every `Button`
   variant lost its label colour, and white-on-teal CTAs fell back to inherited ink
   at roughly 3.5:1 — a WCAG failure that no test and no build error would have
   surfaced. Colour against colour still merges last-wins, so a caller's
   `className` keeps overriding a variant. When a `--text-*` token is added, add
   its class name to `TEXT_SCALE`.
3. **One utility per property per element.** `Card` already applies `p-card`; a
   `p-6 sm:p-8 md:p-10` override on the same element survives the merge and leaves
   the result to stylesheet order. Radius follows the documented rule in
   `tokens.css` — nested boxes go one step down from their container so corners
   read as concentric.
