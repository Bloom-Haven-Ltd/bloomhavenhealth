# Bloom Haven Health — Public Website

The public-facing marketing, education, and app-acquisition website for
Bloom Haven Health: a safe, stigma-free space for young adults around sexual,
reproductive, and mental health.

**Read [ARCHITECTURE.md](./ARCHITECTURE.md) before adding functionality.** In
short: this site *describes* Bloom Haven Health, it does not *operate* it. There
is no admin area, no authentication, no dashboard, and no operational data here.
Those responsibilities live in the Admin Dashboard, the Flutter apps, and the
FastAPI backend.

## Stack

- Next.js 16 (App Router, Turbopack) with static prerendering
- React 19, TypeScript (strict)
- Tailwind CSS 4
- Framer Motion for animation, `react-qr-code` for app download QR codes

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The site builds and runs with **no environment configuration** — every public
config value has a safe default in `src/lib/site.ts`. Copy `.env.example` to
`.env.local` only when you need to override a value for a specific environment
(canonical origin, contact addresses).

The one deliberate exception: `NEXT_PUBLIC_*_URL` app store listings have **no
fallbacks**. Left unset, `/get-the-app` and every download CTA render an honest
"Coming soon" state instead of a link — see
[`docs/APP_DOWNLOAD.md`](docs/APP_DOWNLOAD.md).

Two more exceptions are **server-only** and never reach the browser. Verified
email addresses render nothing until an operator sets them
(`NEXT_PUBLIC_SUPPORT_EMAIL`, `NEXT_PUBLIC_PARTNERS_EMAIL` — see
[`docs/CONTACT.md`](docs/CONTACT.md)), and the form endpoints post to
`BLOOM_API_BASE_URL` with an optional `BLOOM_INQUIRY_INGEST_TOKEN` shared secret.
Local development needs neither; production needs both configured or submissions
will not reach the inbox.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Local dev server (Turbopack) |
| `npm run build` | Production build; prerenders every route |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint (`next/core-web-vitals` + typescript) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Vitest — content integrity, form validation, API handler behaviour |

All six must pass before a change is merged.

## Routes

| Path | Purpose |
| --- | --- |
| `/` | Homepage — brand, value proposition, app download |
| `/about` | Our story, mission, values |
| `/services` | Care services explained |
| `/resources` | Health education hub (search, topics, curated related) |
| `/resources/[slug]` | Published article pages (static, generated per slug) |
| `/partners` | Partner pathway — information **and** the partnership enquiry form |
| `/contact` | Contact experience — verified channels plus the public message form |
| `/faq` | Frequently asked questions (search, categories, accordion) |
| `/myths-vs-facts` | Health misinformation counter |
| `/get-the-app` | App discovery & acquisition — patient vs partner, verified capabilities, live availability, QR |
| `/privacy` | What the forms collect, what they never do, and who can read a message |
| `/design-system` | Internal token and component reference |
| `POST /api/contact` | The `/contact` form's destination (server-side only) |
| `POST /api/partner-inquiry` | The `/partners` enquiry's destination (server-side only) |

Every page is prerendered statically; only the two form endpoints run on demand.
The route tree holds no GET handlers, so the form endpoints cannot be crawled,
cached or prefetched. Legal pages for terms, cookies, and disclaimer are not yet
authored (tracked as launch-phase work).

## Layout

```text
src/
├── app/                 # one folder per public route
├── components/
│   ├── layout/          # Header, Footer
│   ├── sections/        # page sections used by the marketing routes
│   ├── services/        # service-page components + theming
│   ├── resources/       # resource cards, library, article renderer, share
│   ├── app/             # app discovery & download components (patient + partner)
│   ├── about/           # team card
│   ├── forms/           # contact + partner enquiry forms and their field primitives
│   ├── contact/         # emergency notice, page-view beacon
│   ├── faq/             # FaqExplorer — the interactive leaf over prerendered answers
│   └── ui/              # Button, Card, Accordion, Badge, PhoneMockup
├── content/
│   ├── services.ts       # service catalogue (single source of truth)
│   ├── resources.ts      # health education content + taxonomy + disclaimers
│   ├── apps.ts           # the two mobile products: capabilities, availability, store URLs
│   ├── contact.ts        # channels, topics, limits, guidance — verified only
│   ├── faq.ts            # the FAQ library, each answer carrying its evidence
│   ├── partnership.ts    # organisation types, interests, lead-not-application copy
│   └── about.ts          # institutional / trust copy
├── lib/
│   ├── site.ts          # public brand configuration
│   ├── analytics.ts     # privacy-conscious dataLayer events
│   ├── inquiry/         # shared zod schema + the server-side submission pipeline
│   └── utils.ts         # cn(), formatDate(), slugify()
└── proxy.ts             # baseline security headers
```

## Working on this site

- Prefer Server Components; keep `"use client"` scoped to the smallest
  interactive leaf. Do not add a global provider or client state store.
- No administrative interfaces, tables, metrics, or staff-only controls.
- Never introduce secrets, service credentials, tokens, or authenticated API
  calls into client code. Anything `NEXT_PUBLIC_*` ships to the browser.
- This is a healthcare brand: do not collect unnecessary health information, and
  keep error messages free of internal paths, stack traces, or provider detail.
- Images go through `next/image`; if you add a remote host, allowlist it in
  `next.config.ts`.

## Services

Service content has a single source of truth in `src/content/services.ts`. The
homepage, `/services` hub, `/services/[slug]` detail pages, SEO, structured
data, and analytics all read from that model — adding a service means adding
one entry, not editing several files. See [`docs/SERVICES.md`](docs/SERVICES.md)
for the content model, routing, SEO, analytics, and governance rules.

## About & Trust

The `/about` experience reads all institutional copy from
`src/content/about.ts` and never invents team, impact, testimonial, or
partnership claims. See
[`docs/ABOUT_AND_TRUST.md`](docs/ABOUT_AND_TRUST.md) for the page architecture,
naming convention, trust-claim rules, structured data, and content-review
process.

## Health education & resources

Health education lives in one typed module, `src/content/resources.ts`: the
resource model, the category taxonomy, myths-and-facts items, and the centralized
educational disclaimer and emergency boundary. `/resources`, the article pages,
`/myths-vs-facts`, the homepage preview, related blocks on service pages, the
sitemap, SEO, structured data, and analytics all read from it.

Only `status: "published"` content is generated as a route, listed in the
sitemap, returned by search, or linked from a service page — an unreviewed
article is invisible publicly rather than quietly shipped. Articles never claim
authorship, clinical review, citations, or statistics that do not exist, and say
so plainly when those things are missing. See
[`docs/RESOURCES.md`](docs/RESOURCES.md) for the content model, publication
lifecycle, search-privacy rules, and the open content gaps.

## Apps & downloads

There are two distinct products — the **Bloom Haven** patient app and the
**Bloom Partner** professional app — and both are described by one record each
in `src/content/apps.ts`. Every download button, QR code, availability label,
FAQ answer and CTA on the site reads from that module.

A store link is rendered only when a verified listing exists. URLs come from
`NEXT_PUBLIC_*` variables, are accepted only on the official store hosts, and
have no fallbacks: with nothing configured, the UI shows a plainly-labelled
"Coming soon" state rather than a button that leads nowhere. Capability claims
are read out of the Flutter codebases, and the page never implies that an
unpublished app is installable.

See [`docs/APP_DOWNLOAD.md`](docs/APP_DOWNLOAD.md) for the availability model,
CTA placement rules, QR destination logic, analytics, the deep-link decision,
and the content gaps that block launch.

## Contact, FAQ & lead capture

`/contact` and `/partners` are the two ways a message reaches the team; `/faq` is
the way a visitor avoids sending one. Three invariants govern all three:

- **A contact channel appears only if it is verified to work.** `bloomhealth.com`
  publishes an RFC 7505 null-MX record and `v=spf1 -all`, so it accepts no mail at
  all — the addresses this site used to print were provably undeliverable. They are
  gone; a channel switches on by setting its environment variable, and an unset
  variable renders nothing rather than a guess.
- **A public form must not become a shadow medical record.** No clinical field
  exists, the topic taxonomy has no emergency or symptom option, the message field
  carries an explicit warning, and there is no newsletter because there is no
  mailing infrastructure to honour one.
- **Every FAQ answer names its evidence.** `src/content/faq.ts` stores a `source`
  per item; a claim with nothing to point at cannot be written down.
- **The privacy notice describes these forms, in the forms' own words.** `/privacy`
  renders the same `DATA_COLLECTED` list printed beside each form, and
  `tests/privacy-disclosure.test.ts` fails if a schema field is added without a
  matching disclosure. It states the things that are not settled yet — no published
  retention period, no self-service export — instead of implying a policy that does
  not exist. It is engineering-authored and still needs legal review.

Submissions are validated by one shared Zod schema on both sides, guarded by
honeypot, origin checks, body-size limits and two rate limits, then written to
`public_inquiries` in `bloom-backend`, where the staff inbox reads them. No PII
ever enters analytics, URLs or logs, and error copy never blames the visitor for
our failure.

See [`docs/CONTACT.md`](docs/CONTACT.md), [`docs/FAQ.md`](docs/FAQ.md) and
[`docs/LEAD_CAPTURE.md`](docs/LEAD_CAPTURE.md) for the channel model, content
governance, the API contract, the security layers, retention status and the
open gaps.

## Deployment

`npm run build` produces a static site plus two on-demand form endpoints. Deploy to
any Next.js-capable host (Vercel or equivalent); the pages have no server-side data
dependencies, but `/api/contact` and `/api/partner-inquiry` need
`BLOOM_API_BASE_URL` (and, in production, a matching `BLOOM_INQUIRY_INGEST_TOKEN`
on this app and `bloom-backend`) or enquiries will not reach the inbox. Secrets stay
server-side: nothing without a `NEXT_PUBLIC_` prefix is ever sent to the browser.
