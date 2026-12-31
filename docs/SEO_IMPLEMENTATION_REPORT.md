# SEO Implementation Report — Bloom Haven Health Public Website

Date: 31 December 2026
Companion documents: `SEO_AUDIT_REPORT.md`, `SEO_DEPLOYMENT_GUIDE.md`,
`SEO_KEYWORD_STRATEGY.md`, `SEO_INDEXING_CHECKLIST.md`.

## 1. What existed before

- Next.js 16 App Router site, all pages statically prerendered.
- Per-page `Metadata` objects in each page file, with unique titles and
  descriptions and canonical tags.
- `src/app/sitemap.ts` (published resources and services included) and
  `src/app/robots.ts`.
- Inline JSON-LD on several pages (Organization, WebSite with a non-functional
  SearchAction, BreadcrumbList, FAQPage, Article, ItemList).
- `@vercel/analytics` and a privacy-safe `window.dataLayer` event layer.
- Default site URL `https://bloomhealth.com`; no OG image asset; no logo.png.

## 2. What was implemented

### Central SEO architecture (`src/lib/seo/`)

| File | Responsibility |
| --- | --- |
| `config.ts` | Canonical origin (`https://bloomhavenhealth.com`), default title/description/tagline, default OG image, logo path, locale, keyword themes, verified social URLs, verification and analytics env reads. |
| `canonical.ts` | `canonicalPath`, `canonicalUrl`, `absoluteUrl` — HTTPS apex, no trailing slash, no query/fragment, rejects external input. |
| `metadata.ts` | `buildPageMetadata` (title, description, canonical, robots, Open Graph, Twitter card, article fields) and `buildRootMetadata` (metadataBase, defaults, robots/googleBot, verification, icons). |
| `schema.ts` | `organizationSchema`, `websiteSchema`, `webPageSchema`, `breadcrumbSchema`, `serviceSchema`, `articleSchema`, `faqPageSchema`, `serializeJsonLd`. |
| `src/components/seo/JsonLd.tsx` | Server components: `JsonLd`, `OrganizationSchema`, `WebsiteSchema`, `WebPageSchema`, `BreadcrumbSchema`, `ServiceSchema`, `ArticleSchema`, `FaqSchema`. |

All builder output is grounded in existing content. No ratings, reviews,
licences, addresses, clinicians or medical claims were added. `SearchAction`
was removed because no URL-based site search exists.

### Page-level metadata

All public pages now use `buildPageMetadata`: homepage, about, services hub,
service detail, resources hub, article pages, myths-vs-facts, FAQ, get-the-app,
waitlist, partners, contact, privacy, terms.

- Homepage title: `Bloom Haven Health | Sexual, Reproductive & Mental Wellness`.
- Homepage description uses the approved brand copy.
- Every page gets a canonical URL, Open Graph image, Twitter card and robots
  directive. Article pages keep their published/modified dates and tags; service
  and article pages use their own images.
- Root layout provides `metadataBase`, default title/description, `googleBot`
  directives and optional verification tags.

### Sitemap (`src/app/sitemap.ts`)

- Absolute HTTPS URLs on the canonical origin.
- Includes `/waitlist` (was missing).
- Includes all 5 services and 3 published articles.
- Excludes drafts/review articles, `/api/*`, `/design-system`.
- `lastModified` only from real content dates; static pages omit it.

### Robots (`src/app/robots.ts`)

- Allows `/`, disallows `/api/` and `/design-system`.
- Declares sitemap and host using the canonical origin.
- Comment states that robots.txt is not access control and that any future
  private route needs server-side protection, `noindex`, and sitemap exclusion.

### Canonical URLs and redirects (`next.config.ts`)

- `www.bloomhavenhealth.com/*` → `https://bloomhavenhealth.com/*` permanent
  redirect (single hop, 308).
- Trailing slashes are normalised by Next.js default behaviour and by
  `canonicalPath`; canonicals never include query strings.
- Existing security headers in `src/proxy.ts` were left untouched.

### Structured data

- Homepage: `Organization` + `WebSite` (no SearchAction).
- About: `Organization` + `BreadcrumbList`.
- Services hub: `BreadcrumbList`.
- Service detail: `Service` + `BreadcrumbList` + `FAQPage`.
- Resources hub: `BreadcrumbList`.
- Article pages: `Article` + `BreadcrumbList` (Organization author when no named
  person exists).
- FAQ: `FAQPage` + `BreadcrumbList`.
- Get the app: `WebPage` + `BreadcrumbList` + `FAQPage`.
- Contact, partners, waitlist, privacy, terms: `BreadcrumbList` (and `WebPage`
  where already present).
- All JSON-LD now escapes `<`, `>` and `&`.

### Internal linking

- Added `id={service.slug}` anchors to service cards on `/services` so the
  footer deep links (`#sexual-health`, `#mental-health`,
  `#pharmacy-support`) resolve.
- Existing links between services, resources, FAQ, about, contact and
  `/get-the-app` were reviewed; all public pages are reachable from Header or
  Footer (no orphaned pages).

### Image SEO

- Added `public/og-image.jpg` (1200×630) for social sharing.
- `next.config.ts` now prefers AVIF and WebP for `next/image`.
- Existing explicit `width`/`height`/`fill+sizes`, alt text and `priority` on
  LCP images were reviewed and left unchanged. Decorative images keep
  `aria-hidden` and empty alt.
- `scripts/generate-og.ps1` regenerates the OG image from the brand colours and
  logo.

### Performance

- No layout or functionality changed.
- Image format negotiation added (AVIF/WebP).
- Fonts were already self-hosted via `next/font`.
- Build output confirms all pages remain statically prerendered.
- Lighthouse was not run (no browser tooling available in this environment).

### Analytics preparation

- Existing `@vercel/analytics` and `window.dataLayer` event layer preserved.
- Added optional `GoogleAnalytics` component (`src/components/analytics/GoogleAnalytics.tsx`)
  that loads GA4 only when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set.
- No new event properties were added. Existing rules stay in force: no names,
  emails, phone numbers, messages, search terms, symptoms, conditions or
  appointment details ever enter analytics.
- No authenticated routes exist in this app, so no private activity can be
  tracked by the public-site analytics.

### Google / Bing verification

- `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` → `verification.google`.
- `NEXT_PUBLIC_BING_SITE_VERIFICATION` → `verification.other["msvalidate.01"]`.
- Left unset; no tokens invented.

### IndexNow

- `GET /{key}.txt` rewritten to `/api/indexnow/key`, which returns the key only
  when it matches `INDEXNOW_KEY`.
- `POST /api/indexnow` accepts `{ "urls": [...] }` with header
  `x-indexnow-secret` matching `INDEXNOW_SUBMIT_SECRET`. It accepts only
  `https://bloomhavenhealth.com` public paths, blocks `/api/*` and
  `/design-system`, deduplicates URLs and forwards to `api.indexnow.org`.
- Disabled (503) until both env vars are set.

## 3. Files created or modified

**Created**

- `src/lib/seo/config.ts`
- `src/lib/seo/canonical.ts`
- `src/lib/seo/metadata.ts`
- `src/lib/seo/schema.ts`
- `src/components/seo/JsonLd.tsx`
- `src/components/analytics/GoogleAnalytics.tsx`
- `src/app/api/indexnow/route.ts`
- `src/app/api/indexnow/key/route.ts`
- `public/og-image.jpg`
- `scripts/generate-og.ps1`
- `docs/SEO_AUDIT_REPORT.md`
- `docs/SEO_IMPLEMENTATION_REPORT.md`
- `docs/SEO_DEPLOYMENT_GUIDE.md`
- `docs/SEO_KEYWORD_STRATEGY.md`
- `docs/SEO_INDEXING_CHECKLIST.md`

**Modified**

- `src/lib/site.ts` (default domain and slash normalisation)
- `src/app/layout.tsx` (root metadata, optional GA)
- `src/app/page.tsx` (metadata, JSON-LD)
- `src/app/about/page.tsx` (metadata, JSON-LD, social URLs)
- `src/app/services/page.tsx` (metadata, JSON-LD, service anchors)
- `src/app/services/[slug]/page.tsx` (metadata, Service/Breadcrumb/FAQ JSON-LD)
- `src/app/resources/page.tsx` (metadata, JSON-LD)
- `src/app/resources/[slug]/page.tsx` (metadata, Article/Breadcrumb JSON-LD, share URL)
- `src/app/contact/page.tsx`
- `src/app/faq/page.tsx`
- `src/app/get-the-app/page.tsx`
- `src/app/myths-vs-facts/page.tsx`
- `src/app/partners/page.tsx`
- `src/app/privacy/page.tsx`
- `src/app/terms/page.tsx`
- `src/app/waitlist/page.tsx`
- `src/app/sitemap.ts` (rewritten)
- `src/app/robots.ts` (rewritten comments and rules)
- `next.config.ts` (image formats, www redirect, IndexNow rewrite, cache headers)
- `.env.example` (domain, verification, analytics, IndexNow placeholders)

## 4. Test results (31 December 2026 run)

| Check | Result |
| --- | --- |
| `npm run typecheck` | Passed, 0 errors |
| `npm run lint` | Passed, 0 errors (1 pre-existing unused-import warning in `src/app/privacy/page.tsx`) |
| `npm run test` | Passed, 5 files / 81 tests |
| `npm run build` | Passed; all public pages static (`○` / `●`), only API routes dynamic (`ƒ`) |
| `GET /robots.txt` | 200; allows `/`, disallows `/api/` and `/design-system`; sitemap and host on `https://bloomhavenhealth.com` |
| `GET /sitemap.xml` | 200; 20 canonical URLs (12 static + 5 services + 3 published articles), no `/api`, `/design-system` or draft/review article |
| Public pages (`/`, `/about`, `/services`, `/services/sexual-health`, `/resources`, one article, `/myths-vs-facts`, `/faq`, `/get-the-app`, `/waitlist`, `/partners`, `/contact`, `/privacy`, `/terms`) | All 200; each has exactly one `<h1>` and one canonical tag on `https://bloomhavenhealth.com` |
| Homepage metadata | Title `Bloom Haven Health | Sexual, Reproductive & Mental Wellness`; `og:image` → `https://bloomhavenhealth.com/og-image.jpg`; `twitter:card` = `summary_large_image`; no `SearchAction` in JSON-LD |
| Structured data on `/about`, `/services/sexual-health`, article | `Organization` + `BreadcrumbList`; `Service` + `BreadcrumbList` + `FAQPage`; `Article` + `BreadcrumbList` with `og:type=article` |
| `GET /og-image.jpg` | 200, `image/jpeg` |
| `Host: www.bloomhavenhealth.com` on `/about` | 308 to `https://bloomhavenhealth.com/about` |
| Unknown route and `/design-system` in production | 404 |
| IndexNow without env vars | Key file 404, `POST /api/indexnow` 503 (disabled until configured) |
| Lighthouse / Core Web Vitals | Not run: no browser tooling was available in this environment |

## 5. External setup still required

- Google Search Console: verify `bloomhavenhealth.com` (DNS TXT or the
  `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` meta tag) and submit
  `https://bloomhavenhealth.com/sitemap.xml`.
- Bing Webmaster Tools: verify (Import from GSC or
  `NEXT_PUBLIC_BING_SITE_VERIFICATION`) and submit the sitemap.
- Host/DNS: ensure HTTPS, the apex domain is primary, `www` redirects to apex,
  and the deployment sets `NEXT_PUBLIC_SITE_URL=https://bloomhavenhealth.com`.
- IndexNow (optional): generate a key and secret, set `INDEXNOW_KEY` and
  `INDEXNOW_SUBMIT_SECRET`, then submit changed URLs.
- GA4 (optional): set `NEXT_PUBLIC_GA_MEASUREMENT_ID` only after confirming
  privacy requirements with the organisation.

## 6. Remaining issues

- No Search Console / Bing verification or indexing confirmation was possible.
- Lighthouse / Core Web Vitals were not measured.
- Content copy that mentions `bloomhealth.com` mail records needs an owner
  review now that the production domain is `bloomhavenhealth.com`.
- No medical reviewer is named on articles (intentional, unchanged).
- The homepage hero remains a client component (Framer Motion); review with real
  field data before refactoring.
