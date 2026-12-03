# Health Education & Resources Architecture

The resource platform is the trust centre of the marketing site: it explains
health topics plainly, shows the limits of what it explains, and hands the
reader to a real Bloom service when the question stops being informational.

This document covers the content model, the publishing lifecycle, and the rules
that keep health information honest. It assumes you have read
[`ARCHITECTURE.md`](../ARCHITECTURE.md) (this site describes Bloom, it does not
operate it) and [`SERVICES.md`](SERVICES.md).

## Principle

**Quality and responsibility of health information outranks the quantity of
content published.**

An article that is not ready does not ship. A claim nobody has verified is not
made. An author who has not approved the attribution is not named. Every
mechanism below exists to make those three statements enforced by code rather
than by discipline.

Concretely:

- No fabricated medical facts, statistics, study results, credentials, authors,
  reviewers, citations, organisations, partnerships, or testimonials.
- No verification language ("medically verified", "doctor-reviewed",
  "evidence-based") unless the underlying review genuinely exists.
- Educational content is never diagnosis, treatment, or individualised advice,
  and says so on every article.
- Publication and update dates are real. Nothing is backdated or re-dated to
  look fresh.

## Single source of truth

`src/content/resources.ts` holds every resource, the category taxonomy, the
myths-and-facts items, and the centralized disclaimer/emergency copy. The
homepage preview, `/resources` hub, article pages, `/myths-vs-facts`, related
blocks on service pages, SEO, structured data, sitemap, and analytics all read
from it. There is no CMS, no API, and no admin surface — adding content means
adding one typed object and rebuilding.

The model is written to be CMS-portable: the fields map onto a headless
content-type one-to-one, so a future provider replaces the array, not the
components.

## The content model

```ts
type ResourceStatus = "draft" | "review" | "published";

interface HealthResource {
  slug: string;                 // stable, URL-facing — never recycle
  title: string;
  excerpt: string;              // card + meta description seed
  type: "Article" | "Guide" | "Myth vs Fact";
  category: ResourceCategoryKey;
  tags: string[];
  content: ResourceBlock[];     // structured blocks, never HTML strings
  image?: string;               // omit when no approved image exists
  imageAlt?: string;
  author?: Person;              // optional — set only for a real, approved person
  reviewer?: Person;
  publishedAt?: string;         // ISO date, real only
  updatedAt?: string;
  reviewedAt?: string;
  sources?: SourceReference[];  // only sources that genuinely informed the text
  status: ResourceStatus;
  featured?: boolean;           // editorial selection, not "the newest"
  relatedServices?: string[];   // Phase 4 service slugs
  relatedResources?: string[];  // curated, deliberate relationships
  seo: { title: string; description: string };
}
```

Content is an array of **structured blocks**, rendered as React text nodes:

| Block | Fields | Renders as |
| --- | --- | --- |
| `heading` | `text`, `level?: 2 \| 3` | `h2` / `h3` with a slug id (TOC anchor) |
| `paragraph` | `text` | `p.text-body-lg` |
| `list` | `items[]`, `ordered?` | `ul` / `ol` with brand markers |
| `quote` | `text` | `blockquote` |
| `callout` | `title`, `body`, `tone?: "info" \| "urgent"` | `Alert` (`brand` / `warning` tint) |

This is a security decision as much as a formatting one (§47): content can never
carry executable markup, so there is no `dangerouslySetInnerHTML` anywhere in the
resource pipeline. The only raw `<script>` tags in the codebase are the JSON-LD
blocks that the app itself generates from static, typed data.

## Categories and taxonomy

`RESOURCE_CATEGORIES` is a fixed, small taxonomy that mirrors the service
taxonomy, each entry pointing at one related service slug:

| Key | Label | Related service |
| --- | --- | --- |
| `mental-health` | Mental Health | `mental-health` |
| `sexual-health` | Sexual Health | `sexual-health` |
| `reproductive-health` | Reproductive Health | `sexual-health` |
| `wellbeing` | Wellbeing | `mental-health` |
| `getting-started` | Getting Started | `telehealth` |

Categories with zero published resources are **not rendered** as chips or topic
cards (`getCategoryCounts()` drives that). An empty taxonomy slot is an honest
gap, not a UI failure. Tags are free-text and used for search matching and
`Article` schema keywords only — they are not a second navigation.

## Publishing lifecycle

`status` is a gate, evaluated in exactly one place per concern:

```text
draft      → written, not reviewed            renders nowhere
review     → awaiting clinical/factual sign-off  renders nowhere
published  → cleared to be public             renders everywhere
```

- `isPublished()` / `getPublishedResources()` are the only read path used by the
  UI. `getResourceSlugs()` feeds `generateStaticParams()`, so unpublished
  articles **are never generated as routes** — a direct visit to a draft URL is
  a 404, and the draft title never appears in a client bundle.
- `sitemap.ts` calls `getPublishedResources()`; drafts cannot be crawled
  because they do not exist in the sitemap or on any page.
- `getResourceBySlug()` filters to published, so `services/[slug]` can never
  render a link to a draft, and `relatedResources` slugs degrade silently to
  nothing rather than to a broken card.
- `getAllResources()` exists for authoring checks only and is not imported by
  any route.

The current corpus demonstrates the gate rather than merely describing it: four
articles exist, three are published, and
`exploring-contraception-options` is held at `review` because it names method
effectiveness — a clinical claim that needs a clinician. It is invisible
publicly. Do not publish it before that review happens.

### Publication decision rules

Publish only when all of these hold:

1. The guidance is qualitative, widely accepted, and contains no dosage,
   statistic, diagnostic, or treatment instruction; **or** the clinical content
   has been reviewed and carries `reviewedAt` + `reviewer`.
2. Every sentence survives the question "how do we know?" — if the answer is
   "we assumed", the sentence is deleted or the article stays in review.
3. The article renders the educational disclaimer and the emergency boundary
   (automatic — see below).
4. Any date shown is the real date of that event.

## Dates and reading time

`formatDate()` in `src/lib/utils.ts` renders `en-GB` dates and returns `""` for
missing or invalid input. The article meta row prints *Published*, *Updated*,
and *Last reviewed* only when the corresponding field exists; an absent field
prints nothing rather than defaulting to today. Reading time is derived from the
actual block word count (`estimateReadingTime()`, ~200 wpm), so it is a
measurement, not a guess.

## Disclaimer and emergency boundary

Centralized in the content module and rendered once per article through
`ArticleDisclaimer` → `Alert`:

- `EDUCATIONAL_DISCLAIMER` — "…for educational purposes and is not a substitute
  for professional medical advice, diagnosis, or treatment."
- `EMERGENCY_BOUNDARY` — "Bloom is not an emergency medical service…" with
  instruction to contact local emergency services.

Articles must not write their own variant of either message; divergent
disclaimers are how readers end up unsure which one applies. Crisis-specific
advice (hotline numbers, protocols) requires reviewed, authoritative sources and
is deliberately not present yet — see Content gaps.

## Authorship and review, honestly surfaced

When `author` is unset the article page states that it was written by the Bloom
Haven Health content team **and** that no named clinician has reviewed it yet.
The `Article` JSON-LD `author` falls back to the `Organization` for the same
reason. The "Sources and review" card lists real `sources` when present; when
there are none it says that no source was used and no clinician is credited
because no review has happened. That transparency is a feature of the page, not
an apology.

## Routing

```text
/resources                    hub — Server Component (+ Suspense client leaf)
/resources/[slug]             article — Server Component + SSG
/resources/[slug]/not-found    branded 404 for unknown/unpublished slugs
/myths-vs-facts               curated myths, grouped by topic — Server Component
```

Client JS is confined to the smallest interactive leaves:
`ResourceLibrary` (search + filter), `ResourceCard` / `TopicCard` /
`TrackedServiceCard` / `MythFactList` / `ShareControls` (click and share
analytics), and `ResourceViewBeacon` (a `null`-rendering view beacon). The hub
renders its full library into HTML, so with JavaScript disabled the page is
still a readable, browsable index — the search box and chips are the only parts
that need JS, and a `<noscript>` line says so.

Two deliberate consequences, both worth knowing before changing the code:

- `ResourceLibrary` must **not** call `useSearchParams()`. On a statically
  prerendered page that hook makes Next bail the whole subtree out to
  client-side rendering, which would strip every article link out of the hub's
  HTML. The component reads `window.location.search` through
  `useSyncExternalStore` and writes with `history.replaceState`, so the URL
  stays shareable while the grid stays server-rendered (`getServerSnapshot`
  returns the empty query, so the prerender always shows everything).
- "Start here" (the featured resource) is an editorial slot outside the library
  and is intentionally not filtered by the search box or topic chips.

## Hub section order

```text
Hero (breadcrumbs + "what these resources are — and are not")
→ Featured (editorial pick)
→ Library (search + topic chips + results, inside Suspense)
→ Topics (categories with published content only)
→ Myths preview (two items, linking to /myths-vs-facts)
→ From understanding to support (related services)
→ "Something not covered yet?" (contact / get-the-app)
```

When nothing is published, the hub renders the empty-state copy instead of an
empty grid. There is no newsletter form anywhere: no subscription backend
exists, so the call to action routes to real channels.

## Article page structure

```text
Breadcrumbs → type/category badges → h1 → excerpt → meta row →
authorship block → hero image (when approved) →
sticky TOC rail (only when ≥ 3 h2-level headings exist) + body →
Sources and review → Disclaimer + emergency boundary → Share →
Keep reading (curated related) → Need more support (services + CTA)
```

The TOC is plain in-page anchors with no script, and is skipped entirely for
articles short enough that a contents list would be noise (`MIN_HEADINGS = 3`,
`h2`-level only). Images use `next/image` with
real `alt`; a `figcaption` is only rendered when an actual caption or credit
exists.

## SEO and structured data

- Every article emits a unique `seo.title` / `seo.description`, a `canonical`
  under `SITE_URL`, and Open Graph metadata with `og:type: article`,
  `article:published_time` / `article:modified_time` from real dates, and
  `og:image` only when the resource has one.
- Article pages embed `Article` + `BreadcrumbList` (+ `WebPage`); the hub embeds
  `BreadcrumbList`; `/myths-vs-facts` embeds `ItemList` (flat, correctly
  incremented positions) + `BreadcrumbList`.
- Unknown or unpublished slugs return `robots: { index: false, follow: false }`
  alongside the not-found render.
- `src/app/sitemap.ts` lists static routes, service pages, and published
  resources, using `updatedAt ?? publishedAt` as `lastModified`.
  `src/app/robots.ts` allows the whole public site, disallows `/api` and
  `/design-system`, and points at the sitemap. Draft protection comes from not
  generating the page, not from a crawl directive.

## Search (privacy-safe)

Resource search is **in-browser and metadata-only**. `ResourceLibrary` receives
`SearchableResource[]` built by `toSearchableResource()` from title, excerpt,
category, and tags. Article body text is deliberately not duplicated into the
client payload — it is already in the rendered HTML and shipping it separately
would only widen what a search can leak. Matching is all-terms (every word must
appear somewhere), and the raw typed value is what goes into the URL, so a
multi-word query such as `mental health` can be typed without the field snapping
back mid-space.

State lives in the URL (`/resources?search=…&topic=…`), so a search is shareable
and reload-stable while the page still prerenders statically — the filter is
applied right after hydration, never during the first render, so server and
client markup agree. The search field is a labelled `type="search"` input inside
`role="search"`, with a clear control, `aria-pressed` topic chips, and
`aria-live="polite"` result counts.

`searchResources()` in the content module is the body-aware server-side
equivalent; it is not wired to a route today because the corpus is small enough
to filter client-side (§34). If the library grows past what fits in one payload,
move filtering behind a route handler and keep the no-query-to-analytics rule.

## Analytics

Events are pushed to `window.dataLayer` (`src/lib/analytics.ts`). The Phase 6
set is:

| Event | Properties | Fired by |
| --- | --- | --- |
| `resource_view` | `resource_slug`, `category` | `ResourceViewBeacon` |
| `resource_card_click` | `resource_slug`, `category`, `context`, `destination` | `ResourceCard` |
| `service_related_resource_click` | same | Related-resources block on a service page |
| `resource_related_resource_click` | same | "Keep reading" on an article |
| `resource_search` | `page_path` **only**; fired once after typing settles, not per keystroke | `ResourceLibrary` |
| `resource_filter` | `category`, `result_count`, `action?` | `ResourceLibrary` chips / reset |
| `resource_category_click` | `category`, `result_count` | `TopicCard` |
| `resource_share` | `resource_slug`, `method` | `ShareControls` |
| `resource_related_service_click` | `service_slug`, `category`, `context` | `TrackedServiceCard`, myths CTA links |
| `myth_fact_view` | `context`, `item_count`, `topics` | `MythFactList` |
| `resource_cta_click` | `destination`, `context` | Hub and article support CTAs |

`context` distinguishes where a card was clicked from (`hub_library`,
`hub_filtered`, `homepage_preview`, `article_related`, `service_<slug>`), which
is how education-to-service attribution stays readable.

**Never add the search query to an event.** In a health context the query itself
can disclose a condition. `resource_search` records that a search happened on a
page, not what was searched. Sharing controls use plain links (`rel="noopener
noreferrer"`) — no third-party embed script is loaded. "Copy link" copies the
address the reader is actually on; the outbound WhatsApp/X links carry the
canonical URL so a shared article always points at its permanent address.

## Related services (education → care bridge)

`RESOURCE_CATEGORIES[].relatedService` and `HealthResource.relatedServices`
reference Phase 4 service slugs; services reciprocate with
`relatedResourceSlugs`. Both directions resolve slugs against the other model at
render time, so neither side can advertise the other's phantom content, and
neither re-types the other's copy.

The bridge is descriptive, not promotional: the section is titled "Need more
support?" and explains what a service does using the service model's own
description. Empty arrays are expected where coverage does not exist yet.

## Creating a resource

1. Add a `HealthResource` to `RESOURCES` with `status: "draft"`.
2. Write `content` as blocks. Plain language, no invented statistics, no
   dosages, no diagnosis or treatment instructions. British English, second
   person, no fear marketing.
3. Set `category` to an existing key; add tags a reader would actually type.
4. Choose `relatedResources` and `relatedServices` deliberately — "what should
   this reader do or understand next", not "what exists".
5. Leave `author`, `reviewer`, `reviewedAt`, `sources`, `image`, `imageAlt`
   unset until they are real. Do not create placeholder identities.
6. Write `seo.title` / `seo.description` that describe this article uniquely.
7. `npm run typecheck && npm run lint && npm run build` — drafts do not
   generate routes, so nothing public changes yet.
8. Move to `review`, then to `published` only when the rules above are satisfied
   and a real date exists. Feature it (`featured: true`) only as an editorial
   choice, and un-feature the previous one.

Removing a resource: delete or un-publish the entry. The route disappears, the
sitemap drops it, and every `relatedResourceSlugs` / `relatedResources`
reference degrades silently. If the URL was ever public, add a redirect in
`next.config.ts` instead of leaving a 404.

## Content safety checklist

- [ ] No unverifiable claim, credential, statistic, or citation.
- [ ] Disclaimer and emergency boundary present (automatic on article pages).
- [ ] No individualised advice; no "you should take/dose…".
- [ ] Uncertainty named where the evidence is genuinely mixed (myths/facts use
      `certainty: "established" | "varies"` and say "It varies" instead of
      pretending to a verdict).
- [ ] Dates real; no cosmetic updates.
- [ ] No raw HTML; blocks only.
- [ ] Analytics carry no query text and no health data about a person.
- [ ] WCAG 2.2 AA: single `h1`, labelled controls, `aria-live` for dynamic
      status, icon-plus-text (never colour alone), visible focus, readable at
      320 px.
- [ ] Legal/privacy review for anything touching conditions, testing, or
      reproductive health in the Ghana/Africa context.

## Content gaps (open, by design)

These are unmet prerequisites, not defects to paper over:

1. **Clinical review** — no published article has a named reviewer. A
   clinician must review each, after which `reviewer` + `reviewedAt` are set.
2. **Contraception guide** — held at `review`; needs the same clinical sign-off
   before publication.
3. **Citations** — only add `sources` for material actually consulted. No
   decorative references.
4. **Author identities** — `author` stays unset until real people approve the
   attribution.
5. **Crisis pathway** — no reviewed Ghana crisis numbers exist in the model, so
   no advice is given beyond "contact local emergency services".
6. **Imagery and social proof** — three local photos are in use; the About/OG
   images and any partner or provider claims remain unverified.

## Testing

No test runner exists for this site. Validation is therefore build-shaped:

```bash
npm run typecheck
npm run lint
npm run build
```

Then confirm, against a production `npm run start`:

- `/resources`, each published article, `/myths-vs-facts` → `200`;
  an unpublished slug → `404`.
- `/sitemap.xml` contains only published resource URLs; `/robots.txt`
  references it.
- One `h1`, one canonical, one `Article` block per article page.
- `grep -rl "<draft title>" .next/static` returns nothing (drafts stay out of
  client bundles).
