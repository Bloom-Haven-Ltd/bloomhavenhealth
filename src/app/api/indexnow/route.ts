import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/site";

/**
 * IndexNow submission endpoint.
 *
 * POST /api/indexnow
 *   Header: x-indexnow-secret: <INDEXNOW_SUBMIT_SECRET>
 *   Body:   { "urls": ["https://bloomhavenhealth.com/resources/..."] }
 *
 * Only URLs on this site's own origin and public page paths are accepted.
 * `/api/*`, `/design-system` and anything outside the canonical origin are
 * rejected, so a private or internal URL can never be announced. The route is
 * disabled (503) unless both INDEXNOW_KEY and INDEXNOW_SUBMIT_SECRET are set.
 *
 * IndexNow is a supplement to the sitemap, not a replacement. It notifies
 * participating engines (Bing, Yandex, Seznam and others) of changed public
 * URLs; Google does not use it.
 */
export const dynamic = "force-dynamic";

const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
const MAX_URLS = 10000;

const BLOCKED_PREFIXES = ["/api/", "/design-system", "/_next/"];

function isAllowedPublicUrl(raw: string): boolean {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  if (url.origin !== SITE_URL) return false;
  if (url.protocol !== "https:") return false;
  const path = url.pathname;
  if (BLOCKED_PREFIXES.some((prefix) => path === prefix || path.startsWith(prefix))) {
    return false;
  }
  return /^\/(?:[a-z0-9-]+\/?)*$/i.test(path);
}

export async function POST(request: Request) {
  const key = process.env.INDEXNOW_KEY?.trim();
  const secret = process.env.INDEXNOW_SUBMIT_SECRET?.trim();

  if (!key || !secret) {
    return NextResponse.json(
      { ok: false, error: "IndexNow is not configured on this deployment." },
      { status: 503 },
    );
  }

  const provided = request.headers.get("x-indexnow-secret")?.trim();
  if (!provided || provided !== secret) {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  const urls = (body as { urls?: unknown })?.urls;
  if (!Array.isArray(urls) || urls.length === 0 || urls.length > MAX_URLS) {
    return NextResponse.json(
      { ok: false, error: `Provide between 1 and ${MAX_URLS} URLs.` },
      { status: 400 },
    );
  }

  const clean = urls.filter((value): value is string => typeof value === "string");
  if (clean.length !== urls.length || !clean.every(isAllowedPublicUrl)) {
    return NextResponse.json(
      { ok: false, error: "Every URL must be a public page on this site's canonical origin." },
      { status: 400 },
    );
  }

  const unique = [...new Set(clean)];

  try {
    const response = await fetch(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(SITE_URL).host,
        key,
        keyLocation: `${SITE_URL}/${key}.txt`,
        urlList: unique,
      }),
      signal: AbortSignal.timeout(8000),
    });

    return NextResponse.json(
      { ok: response.ok, submitted: unique.length, status: response.status },
      { status: response.ok ? 200 : 502 },
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "IndexNow endpoint could not be reached." },
      { status: 502 },
    );
  }
}
