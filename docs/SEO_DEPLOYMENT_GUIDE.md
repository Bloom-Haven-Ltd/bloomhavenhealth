# SEO Deployment Guide — Bloom Haven Health Public Website

This guide covers deployment preparation, environment variables, search-engine
verification, sitemap submission and IndexNow. It does **not** authorise DNS
changes or production deployment by itself.

## 1. Pre-deployment checks (local)

```bash
cd bloom-health-web
npm install
npm run typecheck
npm run lint
npm run test
npm run build
npm run start
```

Then, against `http://127.0.0.1:3000`:

- `GET /` returns 200.
- `GET /robots.txt` shows `Allow: /`, `Disallow: /api/`, `Disallow: /design-system`
  and `Sitemap: https://bloomhavenhealth.com/sitemap.xml`.
- `GET /sitemap.xml` returns valid XML with only
  `https://bloomhavenhealth.com/...` URLs and no `/api`, `/design-system` or
  unpublished resource slugs.
- View source of `/`, `/about`, `/services/sexual-health`, `/resources` and
  `/resources/understanding-anxiety-in-your-20s`:
  - one `<link rel="canonical" href="https://bloomhavenhealth.com/...">` per page;
  - `og:image` points to `https://bloomhavenhealth.com/og-image.jpg` (or the
    page's own image);
  - `twitter:card` is `summary_large_image`;
  - `application/ld+json` blocks parse as valid JSON and use the canonical domain.

## 2. Required configuration

| Variable | Scope | Value / purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public | `https://bloomhavenhealth.com` — canonical origin used in metadata, sitemap, robots, JSON-LD and IndexNow. |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Public, optional | Google Search Console HTML-tag token. Never invent a value. |
| `NEXT_PUBLIC_BING_SITE_VERIFICATION` | Public, optional | Bing Webmaster Tools `msvalidate.01` token. |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Public, optional | GA4 measurement ID (`G-XXXXXXXXXX`). Leave unset to load no third-party analytics. |
| `INDEXNOW_KEY` | Server-only, optional | 8–128 URL-safe characters. Served at `https://bloomhavenhealth.com/{INDEXNOW_KEY}.txt`. |
| `INDEXNOW_SUBMIT_SECRET` | Server-only, optional | Shared secret for `POST /api/indexnow` (`x-indexnow-secret` header). |

Existing form variables (`BLOOM_API_BASE_URL`, `BLOOM_INQUIRY_INGEST_TOKEN`,
support/partner emails, app store URLs) are unchanged — see `.env.example`.

Keep all values out of git. Set them in the hosting provider's environment
settings.

## 3. Host and DNS requirements (manual)

1. Deploy the app with `npm run build` / `npm start` (or the host's Next.js
   preset).
2. Point the apex `bloomhavenhealth.com` at the deployment and enable HTTPS.
3. Keep `www.bloomhavenhealth.com` attached to the same deployment if it is in
   DNS. `next.config.ts` redirects `www` to the apex with a 308; the DNS record
   must still resolve for that redirect to run.
4. Confirm:
   - `https://bloomhavenhealth.com` → 200
   - `http://bloomhavenhealth.com` → 308 to HTTPS
   - `https://www.bloomhavenhealth.com/` → 308 to `https://bloomhavenhealth.com/`
   - `https://bloomhavenhealth.com/about/` → redirect to `/about` (Next.js
     default trailing-slash handling)
   - No redirect loops.
5. Cache headers for `/sitemap.xml` and `/robots.txt` are set in
   `next.config.ts`; confirm the host honours them.

## 4. Google Search Console

1. Open https://search.google.com/search-console and add the **URL prefix**
   property `https://bloomhavenhealth.com` (or a Domain property via DNS TXT,
   preferred if you control DNS).
2. Verification:
   - DNS method: add the TXT record Google provides, then click Verify.
   - HTML tag method: set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` to the token
     from the tag, redeploy, then click Verify.
3. Sitemaps → submit `https://bloomhavenhealth.com/sitemap.xml`.
4. Use URL Inspection → "Request indexing" for the homepage and key pages after
   the first deploy. Do not request every URL at once.
5. Check Pages report for "Crawled – currently not indexed" and "Duplicate,
   Google chose different canonical" and fix real causes.

## 5. Bing Webmaster Tools

1. Open https://www.bing.com/webmasters/ and add
   `https://bloomhavenhealth.com`.
2. Verify by importing from Google Search Console, by DNS, or by setting
   `NEXT_PUBLIC_BING_SITE_VERIFICATION` to the `msvalidate.01` token and
   redeploying.
3. Submit `https://bloomhavenhealth.com/sitemap.xml` (or confirm the imported
   sitemap).

## 6. IndexNow (optional)

1. Generate two random values (for example 32+ hex characters each):
   - `INDEXNOW_KEY`
   - `INDEXNOW_SUBMIT_SECRET`
2. Set both as server-only environment variables on the deployment. Do not
   commit them.
3. Deploy, then confirm `https://bloomhavenhealth.com/{INDEXNOW_KEY}.txt`
   returns the key as plain text and any other `*.txt` key returns 404.
4. Notify changed public URLs:

   ```bash
   curl -X POST https://bloomhavenhealth.com/api/indexnow \
     -H "Content-Type: application/json" \
     -H "x-indexnow-secret: $INDEXNOW_SUBMIT_SECRET" \
     -d '{"urls":["https://bloomhavenhealth.com/resources/understanding-anxiety-in-your-20s"]}'
   ```

5. Only submit URLs that actually changed. Never submit `/api/*`,
   `/design-system`, unpublished content or staging URLs — the endpoint rejects
   them with 400.

## 7. Post-deployment verification

- `curl -I https://bloomhavenhealth.com` → 200 and HTTPS.
- `curl -s https://bloomhavenhealth.com/robots.txt`
- `curl -s https://bloomhavenhealth.com/sitemap.xml | head`
- `curl -sI https://www.bloomhavenhealth.com` → 308 to apex.
- Check `https://bloomhavenhealth.com/og-image.jpg` returns 200 with
  `image/jpeg`.
- Validate structured data with the Schema Markup Validator
  (https://validator.schema.org/) and Google's Rich Results Test on `/`,
  `/services/sexual-health`, `/faq` and one article.
- Confirm pages you do not want indexed (`/design-system`) return 404 in
  production and are not in the sitemap.

## 8. Rollback

All SEO changes are in frontend source files and `next.config.ts`. Revert the
commit and redeploy. No database or backend change is involved.
