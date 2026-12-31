# SEO Indexing Checklist — Bloom Haven Health

Use this checklist at launch and after any content or routing change. Items
marked **[manual]** need access to Search Console, Bing Webmaster Tools, DNS or
the hosting dashboard.

## A. Before deploy

- [ ] `NEXT_PUBLIC_SITE_URL=https://bloomhavenhealth.com` is set in the
      deployment environment (or left unset so the built-in default applies).
- [ ] `npm run typecheck`, `npm run lint`, `npm run test` and `npm run build`
      pass.
- [ ] Build output shows every public page as static (`○` or `●`); only API
      routes are dynamic (`ƒ`).
- [ ] New public page has unique title, description, canonical path and appears
      in `src/app/sitemap.ts`.
- [ ] New article has `status: "published"` before it may be indexed; drafts and
      review articles stay out of the build and sitemap.
- [ ] No new private route was added without server-side protection, `noindex`
      metadata and sitemap exclusion.
- [ ] No personal or health information appears in URLs, titles, descriptions,
      structured data or analytics events.

## B. After deploy — technical checks

- [ ] `https://bloomhavenhealth.com/` returns 200 over HTTPS.
- [ ] `http://bloomhavenhealth.com/` redirects to HTTPS.
- [ ] `https://www.bloomhavenhealth.com/` redirects once (308) to the apex.
- [ ] Trailing-slash variants redirect to the non-slash URL.
- [ ] `/robots.txt` returns 200, allows public pages, disallows `/api/` and
      `/design-system`, and lists
      `Sitemap: https://bloomhavenhealth.com/sitemap.xml`.
- [ ] `/sitemap.xml` returns valid XML with only canonical apex URLs.
- [ ] Sitemap contains no `/api`, `/design-system`, draft/review article or
      unknown slug.
- [ ] Sitemap returns 200 and is reachable without login.
- [ ] Missing routes (for example `/services/not-a-service`) return 404.
- [ ] `/does-not-exist` returns 404, not a redirect to the homepage.
- [ ] `/design-system` returns 404 in production.
- [ ] `https://bloomhavenhealth.com/og-image.jpg` returns 200 `image/jpeg`.
- [ ] Page source: canonical, `og:title`, `og:description`, `og:image`,
      `og:url`, `twitter:card` present on every key page.
- [ ] Page source: JSON-LD parses and validates in
      https://validator.schema.org/ and Google's Rich Results Test.
- [ ] `/privacy` and `/contact` metadata contain no personal data.

## C. Google Search Console **[manual]**

- [ ] Property added for `https://bloomhavenhealth.com` (or Domain property).
- [ ] Ownership verified (DNS TXT or `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`).
- [ ] Sitemap submitted: `https://bloomhavenhealth.com/sitemap.xml`.
- [ ] Homepage and key pages checked with URL Inspection.
- [ ] "Request indexing" used for new or substantially updated pages only.
- [ ] Pages report reviewed after 1–2 weeks for coverage and canonical issues.

## D. Bing Webmaster Tools **[manual]**

- [ ] Site added for `https://bloomhavenhealth.com`.
- [ ] Ownership verified (GSC import, DNS, or
      `NEXT_PUBLIC_BING_SITE_VERIFICATION`).
- [ ] Sitemap submitted.
- [ ] IndexNow configured (optional): `INDEXNOW_KEY` and
      `INDEXNOW_SUBMIT_SECRET` set; `/{INDEXNOW_KEY}.txt` returns the key;
      submission endpoint returns `ok: true`.

## E. IndexNow usage

- Submit only after a meaningful publish or update to a public page.
- Do not submit unchanged URLs repeatedly.
- Do not submit private or internal paths; the endpoint rejects them.
- If a public page is removed, submit the URLs it was linked from so engines
  recrawl, and let the removed URL return 404 or 410.

## F. Ongoing content checks

- [ ] Every published article names its evidence status honestly (no invented
      reviewer or clinician).
- [ ] Medical claims flagged for review are not published until reviewed.
- [ ] Internal links use descriptive anchor text.
- [ ] Images have accurate alt text and explicit dimensions.
- [ ] Emergency and crisis information is accurate and not hidden.
- [ ] Contact channels are shown only when verified.
