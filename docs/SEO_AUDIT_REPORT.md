# SEO Audit Report — Bloom Haven Health Public Website

Date: 31 December 2026
Scope: `bloom-health-web` (the public marketing, education and app-discovery site)
Target domain: `https://bloomhavenhealth.com`

> Indexing status is **not** reported here. No Google Search Console or Bing
> Webmaster Tools access was available during this audit. Nothing in this file
> claims that any page is indexed.

## 1. Architecture inspected

| Item | Finding |
| --- | --- |
| Framework | Next.js 16.5 (App Router), React 19, TypeScript (strict) |
| Rendering | Every page is prerendered static. Only `POST /api/contact`, `POST /api/partner-inquiry`, `POST /api/waitlist` (and new IndexNow handlers) run on demand. |
| Metadata | Native Next.js Metadata API in every page file. |
| Content source | Typed TypeScript modules in `src/content/*` (services, resources, FAQ, apps, contact, partnership, about). No CMS or database. |
| Private routes | **None in this app.** No admin, dashboard, patient, partner-portal or auth routes exist here; those live in other applications (`bloomdashboard`, `bloomhealth`, `bloom-partner`). |
| Analytics | `@vercel/analytics` plus a first-party `window.dataLayer` event layer (`src/lib/analytics.ts`). No GA4 script was installed. |
| Deployment config | `next.config.ts` held image policy only. Root `render.yaml` defines the dashboard service, not this app. |
| Other integrations | Server-to-server form forwarding to `bloom-backend` (`BLOOM_API_BASE_URL`). |

## 2. Route inventory (before changes)

| Route | Purpose | Public / private | Indexing status (intended) |
| --- | --- | --- | --- |
| `/` | Homepage | Public | Indexable |
| `/about` | Mission, values, team | Public | Indexable |
| `/services` | Service hub | Public | Indexable |
| `/services/[slug]` (5 slugs) | Service detail | Public | Indexable |
| `/resources` | Health education hub | Public | Indexable |
| `/resources/[slug]` (3 published) | Article | Public | Indexable; `review`/`draft` articles are never built |
| `/myths-vs-facts` | Health misinformation counter | Public | Indexable |
| `/faq` | FAQ library | Public | Indexable |
| `/get-the-app` | App discovery | Public | Indexable |
| `/waitlist` | App launch waitlist | Public | Indexable (was missing from sitemap) |
| `/partners` | Partnership info + form | Public | Indexable |
| `/contact` | Contact info + form | Public | Indexable |
| `/privacy` | Privacy notice | Public | Indexable |
| `/terms` | Terms of service | Public | Indexable |
| `/design-system` | Internal component reference | Internal | `noindex, nofollow`, 404 in production |
| `/api/contact`, `/api/partner-inquiry`, `/api/waitlist` | POST form handlers | Internal | Disallowed in robots, not in sitemap |

## 3. Findings

| # | Severity | Finding | Evidence | Resolution |
| --- | --- | --- | --- | --- |
| 1 | **Critical** | Default canonical origin was `https://bloomhealth.com`, not the production domain `https://bloomhavenhealth.com`. Every canonical, OG URL, sitemap entry and JSON-LD `url` used the wrong host when `NEXT_PUBLIC_SITE_URL` was unset. | `src/lib/site.ts`, `.env.example` | Fixed default and env template to `https://bloomhavenhealth.com`; trailing slashes are stripped. |
| 2 | **Critical** | `/og-image.jpg` and `/logo.png` were referenced in metadata and JSON-LD but did not exist in `public/`. Social shares had no image and Organization `logo` was a 404. | `src/app/page.tsx`, `src/app/about/page.tsx`, `public/` | Created `public/og-image.jpg` (1200×630) with `scripts/generate-og.ps1`; Organization logo now points to the existing `/web-trans.png`. |
| 3 | High | Homepage `WebSite` schema declared a `SearchAction` pointing at `/resources?q=...`. The resource search is client-side only and never reads a URL query, so the declared action was not functional. | `src/app/page.tsx`, `src/components/resources/ResourceLibrary.tsx` | Removed `SearchAction`. Added only truthful `Organization` and `WebSite` nodes. |
| 4 | High | Organization `sameAs` URLs (`facebook.com/bloomhealth`, `instagram.com/bloomhealth`, `linkedin.com/company/bloomhealth`) did not match the social profiles the footer actually links to (`src/lib/site.ts`). | `src/app/page.tsx`, `src/app/about/page.tsx` | Schema now reads `ORGANIZATION_SAME_AS` from the single social configuration. |
| 5 | High | `/waitlist` was a public, indexable page but was missing from the sitemap. | `src/app/sitemap.ts` | Added. |
| 6 | Medium | Every static sitemap entry used `lastModified: new Date()` (build time). Search engines learn to ignore lastmod values that always equal build time. | `src/app/sitemap.ts` | Static pages omit `lastModified`; articles and services use real content dates where they exist. |
| 7 | Medium | SEO values were duplicated in 13 page files (canonical, OG, Twitter, robots, JSON-LD). Drift was already visible (missing OG images on most pages, Twitter cards only on some). | `src/app/**/page.tsx` | Added `src/lib/seo/{config,canonical,metadata,schema}.ts` and `src/components/seo/JsonLd.tsx`; every public page now uses them. |
| 8 | Medium | Open Graph images and Twitter cards were missing on most pages. | page metadata | `buildPageMetadata` always emits a default OG image and Twitter card; service and article pages use their own image. |
| 9 | Medium | No default OG image in the root layout, no `robots`/`googleBot` defaults, no verification support. | `src/app/layout.tsx` | Added in `buildRootMetadata`. |
| 10 | Medium | No `www` → apex redirect; both hosts would serve duplicate content. | `next.config.ts` | Permanent redirect from `www.bloomhavenhealth.com` to `bloomhavenhealth.com`. |
| 11 | Medium | Footer links to `/services#pharmacy-support`, `/services#mental-health` and `/services#sexual-health` had no matching element IDs on the services hub. | `src/components/layout/Footer.tsx`, `src/app/services/page.tsx` | Added `id={service.slug}` to each service card. |
| 12 | Medium | Images were served only in their original JPEG/PNG format. | `next.config.ts` | `images.formats: ["image/avif", "image/webp"]`. |
| 13 | Medium | No IndexNow support. | — | Added key-file route, submission route and env placeholders. Disabled until keys are set. |
| 14 | Low | JSON-LD was embedded with raw `JSON.stringify` in `dangerouslySetInnerHTML` (no `<` escaping). | multiple pages | Central `serializeJsonLd` escapes `<`, `>`, `&`. |
| 15 | Low | `src/lib/site.ts` had no trailing-slash normalisation on the env value, so `https://x.com/` produced double slashes. | `src/lib/site.ts` | Normalised. |
| 16 | Low | CSS/JS performance could not be measured: no Lighthouse run was possible in this environment. | — | Recorded as an open item (see §5). |
| 17 | Low | Content references to `bloomhealth.com` DNS (null MX) remain in FAQ/contact content and tests. The production domain has moved to `bloomhavenhealth.com`. | `src/content/faq.ts`, `src/content/contact.ts`, tests | Not changed: these are content statements that need an owner's review, not an SEO file edit. Flagged for content review. |
| 18 | Info | No private routes exist in this app, so no private-route exclusion was required beyond `/api/` and `/design-system`. | `ARCHITECTURE.md` | Documented in `robots.ts`. |

## 4. Items verified as already correct

- One `<h1>` per public page.
- Unique title and description on every public page (no duplicates found).
- Canonical tags present on all indexable pages.
- Breadcrumb navigation and `BreadcrumbList` schema on inner pages.
- `FAQPage` schema generated from the same content the page renders.
- Article pages only generated for `status: "published"` resources; drafts are never built, linked or listed.
- `lang="en"`, skip link, explicit image dimensions on `next/image` usages.
- Fonts loaded through `next/font` (no runtime font requests).
- `/design-system` is `noindex, nofollow` and returns 404 in production.
- No personal or health data in URLs, metadata, events or structured data.
- Medical disclaimers and "not yet clinically reviewed" statements are present and were not altered.

## 5. Open items / limitations

1. **Search Console / Bing verification tokens** were not available. The env
   placeholders exist; tags are emitted only once tokens are set.
2. **Lighthouse / Core Web Vitals** were not measured. The homepage hero is a
   client component using Framer Motion; it is a candidate for later
   optimization if field data shows a problem.
3. **Content review:** the domain move from `bloomhealth.com` to
   `bloomhavenhealth.com` means the FAQ and contact copy that describes the old
   domain's mail records need re-verification by the content owner.
4. **No medical reviewer is named** on articles; this is deliberate and was
   preserved.
5. Redirects, DNS and HTTPS at the host level (e.g. Render/Vercel custom domain
   settings) are outside the repository and must be checked at deployment.
