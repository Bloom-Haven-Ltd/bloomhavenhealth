# Services Architecture

This document describes how the Bloom Haven Health public website models,
renders, and maintains its healthcare services.

## Principle

> **Understand → Explore → Trust → Act**

Every service experience answers one question for the visitor:
*"What can Bloom help me with, and what should I do next?"*

The public site is a discovery, education, trust, and app-acquisition layer. It
never becomes a patient portal, dashboard, or clinical system.

## Single source of truth

All service content lives in **one file**:

```text
src/content/services.ts
```

It exports a typed `HealthService[]` array plus two helpers:

```ts
SERVICES            // all services
getServiceBySlug()  // one service by slug (used by the detail page)
getServiceSlugs()   // all slugs (used by generateStaticParams)
```

The homepage section, the `/services` hub, the `/services/[slug]` detail pages,
related-service recommendations, breadcrumbs, SEO metadata, and structured data
**all read from this model**. Nothing about a service is duplicated in JSX.

## The content model

```ts
interface HealthService {
  slug: string;              // stable, SEO-friendly, human-readable
  name: string;
  shortDescription: string;  // card copy
  heroDescription: string;   // detail-page hero copy
  category: ServiceCategory; // drives icon + colour tint
  audience: string;
  audiencePoints: string[];
  includes: string[];        // verified capabilities only
  howItWorks: { step: string; description: string }[];
  expectations: string[];
  faqs: ServiceFAQ[];
  relatedResourceSlugs: string[]; // published resource slugs only
  relatedSlugs: string[];    // intentional relationships, not random
  cta: { label: string; href: string };
  image: string;
  imageAlt: string;
  seo: { title: string; description: string };
  status: "available" | "coming-soon";
}
```

Visual theming (icon, tint) is resolved through static class maps in
`src/components/services/theme.ts` — never dynamic Tailwind string
interpolation, which produces nothing at build time.

### Related education (Phase 6)

`relatedResourceSlugs` replaced an earlier `relatedResources` array that stored
a title, category and href per link. That shape let a service page advertise an
article that did not exist, and it duplicated copy that the resource model
already owns. Service pages now store **slugs only** and resolve them through
`getResourceBySlug()` at render time:

- only `status: "published"` resources resolve, so a link can never point at a
  draft or at a 404;
- title, excerpt, image and reading time are read from the resource model — a
  service page never re-types them;
- an empty array is allowed and expected when no published resource covers that
  service. The section renders nothing rather than inventing a filler link.

See [`docs/RESOURCES.md`](RESOURCES.md) for the resource model and publication
gate.

## Routing

```text
/services            hub / discovery grid  (Server Component)
/services/[slug]     detail page           (Server Component + SSG)
```

`generateStaticParams()` in `src/app/services/[slug]/page.tsx` pre-renders one
static HTML page per service. An unknown slug calls `notFound()`, which renders
the branded `src/app/services/[slug]/not-found.tsx`.

## Detail page section order

```text
Hero → Who it's for → What you can access → How it works →
What to expect → Privacy & safety → FAQ → Related resources →
Primary CTA → Related services
```

Sections are omitted gracefully when there is no verified content. Content
quality always beats filling a slot.

## Adding a service

1. Add one entry to `SERVICES` in `src/content/services.ts`.
2. Ensure `category` exists in `theme.ts` (add icon + tint if it is new).
3. Provide `seo.title`, `seo.description`, `image`, `imageAlt`, and `slug`.
4. Set `status`, link `relatedSlugs` intentionally, and put only real,
   published resource slugs in `relatedResourceSlugs` (empty is correct when no
   article covers the service).
5. `npm run build` — the route is generated automatically. No other file needs
   editing (homepage, hub, nav, SEO, and analytics all read the model).

## Removing a service

Delete its entry from `SERVICES`. Every surface updates on the next build. If
the URL previously existed publicly, add a redirect in `next.config.ts`.

## SEO & structured data

Each detail page emits unique `title`, `description`, `canonical`, Open Graph
metadata, and two JSON-LD blocks: `BreadcrumbList` and (when FAQs exist)
`FAQPage`. Titles must stay unique across services and never keyword-stuffed.

## Analytics (privacy-conscious)

Service interactions push to `window.dataLayer` via `src/lib/analytics.ts`:

```text
service_card_click            service_cta_click           service_app_download_click
service_contact_click         service_faq_open            service_related_resource_click
service_related_service_click
```

Event properties carry only route context (`service_slug`, `service_name`,
`cta_name`, `destination`, `page_path`). **Never** send symptoms, diagnoses,
conditions, appointment details, or any personal health information.

## Content governance rules

- Do **not** invent services, outcomes, statistics, providers, certifications,
  response times, pricing, insurance, or coverage.
- Only list capabilities confirmed by the real Bloom product.
- Emergency boundary is stated on every detail page; Bloom is not an emergency
  service.
- Flag unverified copy rather than publishing a placeholder claim.

> **Never invent healthcare information simply to make a page look complete.**
