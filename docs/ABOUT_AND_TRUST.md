# About & Trust

How the Bloom Haven Health public website presents its institutional story —
and the rules that keep that story credible.

## Guiding principle

> Don't design a page that asks visitors to trust Bloom. Design a page that
> gives visitors enough truthful information to decide whether Bloom deserves
> their trust.

Trust comes from **clarity, transparency, humanity, privacy, and responsible
communication** — never from manufactured social proof.

## Page architecture

`/about` is a Server Component. Sections render in this narrative order:

```text
Hero → Why Bloom exists → The Bloom story → Mission & Vision →
Values → Our approach → Who Bloom serves → Care network →
Trust & privacy → Transparency (is / is not) → Team → Final CTA
```

Sections are only included when supported by verified information. There is
deliberately **no** impact-metrics counter, testimonial carousel, or
"trusted-by" logo wall, because no verified data exists for them yet.

## Content model & single source of truth

All institutional copy lives in **`src/content/about.ts`**:

| Export | Purpose |
| --- | --- |
| `BRAND_NAME` / `BRAND_SHORT` | Canonical naming (see below) |
| `MISSION` / `VISION` | Approved statements |
| `VALUES` | Value cards |
| `APPROACH` | Human-centred design principles |
| `TRUST_POINTS` | Why a visitor can trust Bloom |
| `NETWORK_ROLES` | Care-network professional categories |
| `FOUNDERS` | Real, verified co-founders |

Each structured item carries a `status` (`approved` / `review` / `needs-review`)
so unverified copy is visible to the team without shipping a fake claim. Only
`approved` content is intended for the production build.

## Naming convention

- **`Bloom Haven Health`** — the canonical public brand name. Use it in titles,
  metadata, schema, and first references.
- **`Bloom`** — acceptable short form in running copy.
- **`Bloom Haven Healthcare`** — deprecated. Do not reintroduce it.

`BRAND_NAME` in the content model is the value every page should reference.

## Team content rules

- Only real, self-published people appear (`FOUNDERS`).
- No placeholder people, no fictional clinicians, no AI-generated faces.
- Until a verified photo exists, the card shows **initials**, never a stock or
  generated portrait.
- Biographies are omitted until an approved bio exists — no résumé padding.

## Trust-claim rules

Never state (unless independently verified **and** approved):

- statistics, patient/user counts, satisfaction scores
- certifications, accreditations, awards, "HIPAA/ISO compliant"
- partnerships, funding, media coverage, years of experience
- clinical outcomes, guarantees, or response-time promises
- security absolutes ("100% secure", "unhackable", "completely anonymous")

Privacy copy stays qualitative and links to `/privacy`. Emergency boundaries
are stated explicitly on the Transparency section.

## Structured data

`/about` emits two JSON-LD blocks:

- `BreadcrumbList` — Home → About.
- `Organization` — `name`, `url`, `logo`, `foundingDate` (2024), `founder`
  (real `Person` entries with `sameAs` LinkedIn), and `sameAs` social profiles.

Only verified properties are included. No fake addresses, phones, or profiles.

## SEO

`/about` sets a unique `title`, `description`, `canonical`, Open Graph
(`type: profile`), and Twitter metadata — all built from `BRAND_NAME`. Metadata
lives in `page.tsx`; `layout.tsx` is a passthrough so the title is not
re-templated.

## Analytics (privacy-conscious)

Events (see `src/lib/analytics.ts`):

```text
about_services_cta_click   about_app_download_click   about_contact_click
about_partner_click        about_privacy_click        about_team_profile_click
```

The About page is a Server Component; the only client leaves are
`src/components/about/TeamCard.tsx` and the shared
`src/components/services/TrackedLink.tsx`. Properties carry only route/section
context (`section`, `cta_name`, `destination`, `person_role`). **Never** send
health information, symptoms, or diagnoses.

## Content gaps to resolve before scaling trust

- Verified founder photos + approved short biographies.
- Legal/security-approved privacy & security language (replace qualitative copy
  only if substantiation exists).
- Official social profile confirmation (see `site.ts` `TODO(verify)`).
- Any impact metrics, testimonials, or partner logos — **only** once real and
  consented/verified.
- Final emergency-care wording reviewed by clinical/legal.

## Adding / editing a section

1. Edit `src/content/about.ts` (add the item with an accurate `status`).
2. Reference it in `src/app/about/page.tsx`.
3. If it is interactive or tracked, isolate it as a small client leaf.
4. `npm run build` and re-run the content-quality checklist (below).

## Content quality checklist (per change)

Is it factual? Can we prove it? Is it current? Does it imply an outcome,
certification, partnership, or regulatory approval? Could it read as medical
advice? Is it respectful and clear? Is it consistent with the actual product?
Remove or revise anything that fails.
