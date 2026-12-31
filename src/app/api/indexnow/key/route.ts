import { NextResponse } from "next/server";

/**
 * IndexNow key verification file.
 *
 * A search engine requests `https://bloomhavenhealth.com/{key}.txt` and
 * expects the key as plain text. `next.config.ts` rewrites those requests here;
 * this handler returns the key only when the filename matches the operator's
 * `INDEXNOW_KEY` environment variable. With no key configured, every request
 * is a 404 — no key is ever committed to the repository.
 */
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  const key = process.env.INDEXNOW_KEY?.trim();
  const requested = new URL(request.url).searchParams.get("key")?.trim();

  if (!key || !requested || requested !== key) {
    return new NextResponse("Not found", { status: 404 });
  }

  return new NextResponse(key, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
