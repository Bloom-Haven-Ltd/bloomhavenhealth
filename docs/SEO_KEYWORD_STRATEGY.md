# SEO Keyword Strategy — Bloom Haven Health

Primary market: **Ghana**. Secondary markets: Africa and international
English-speaking audiences.

## 1. Positioning

- Brand promise: **Safe. Private. Judgment-Free.**
- Tagline: **Your safe space for sexual and mental wellness.**
- Audience: young adults seeking sexual, reproductive and mental wellness
  information and digital care.

## 2. Keyword themes and page mapping

Use these themes naturally in titles, descriptions, headings, body copy and
internal link text. Do not keyword-stuff. Do not add claims the service does
not make.

| Theme | Primary page(s) | Notes |
| --- | --- | --- |
| Bloom Haven Health (brand) | `/`, `/about` | Brand title on homepage and Organization schema. |
| Digital healthcare Ghana | `/`, `/about`, `/services` | Use only where the page already describes digital healthcare. |
| Sexual health education Ghana | `/resources`, `/myths-vs-facts`, sexual-health article | Educational content, not treatment claims. |
| Reproductive health education | `/resources`, `/services/sexual-health` | Keep the existing service name "Sexual & Reproductive Health". |
| Mental health support Ghana | `/services/mental-health`, `/resources` | Support and education wording; avoid clinical outcome claims. |
| Sexual wellness support | `/`, `/services/sexual-health` | Matches the brand tagline. |
| Online healthcare consultations Ghana | `/services/telehealth`, `/services` | Telehealth page already describes consultations. |
| Health app Ghana / Bloom Haven app | `/get-the-app`, `/waitlist` | Only state store availability that is actually configured. |

Search intent groups:

1. **Informational:** "is it normal", "how to", "myths about" → `/resources`,
   `/myths-vs-facts`, `/faq`.
2. **Commercial investigation:** "online doctor Ghana", "sexual health
   consultation", "mental health support Ghana" → `/services`,
   `/services/[slug]`.
3. **Transactional / product:** "Bloom Haven app", "download Bloom Haven",
   "health app Ghana" → `/get-the-app`, `/waitlist`.
4. **Trust / navigational:** "Bloom Haven Health about", "Bloom Haven privacy",
   "Bloom Haven contact" → `/about`, `/privacy`, `/contact`, `/partners`.

## 3. Titles and descriptions already in use

- Homepage title: `Bloom Haven Health | Sexual, Reproductive & Mental Wellness`
- Homepage description: approved brand description (see `src/lib/seo/config.ts`)
- Service pages: each uses `service.seo.title` and `service.seo.description`
  from `src/content/services.ts`.
- Articles: each uses `resource.seo.title` and `resource.seo.description` from
  `src/content/resources.ts`.

When adding a page or article, write a unique title (roughly 50–60 characters)
and description (roughly 140–160 characters) that names the topic and the
audience, and keep the brand name at the end of the title.

## 4. Rules for future content

- One primary topic per page; one clear `<h1>`.
- Target Ghana first; mention Ghana only where the page genuinely serves Ghana
  (services, payments, emergency numbers). Do not add "Ghana" to every page.
- Use plain, stigma-free language. Avoid sensational terms and fear-based
  framing.
- Never invent clinicians, licences, statistics, awards, ratings, reviews,
  partnerships, addresses or treatment outcomes to win a keyword.
- Health content that needs clinical review stays out of the index
  (`status: "review"` or `"draft"` in `src/content/resources.ts`) until reviewed.
- Internal links: use descriptive anchor text (for example "sexual health
  education resources", not "click here") and link related services and
  articles to each other, as the service and article models already do.
- Keep queries out of URLs and analytics: resource and FAQ searches stay in the
  browser and must never be sent to analytics.

## 5. Measurement

After Search Console access is available, track:

- Queries and impressions by page (themes above).
- Click-through rate for the homepage, services and top articles.
- Indexed pages vs sitemap pages.
- Core Web Vitals (mobile and desktop).

No ranking or traffic claim is made in this document.
