/**
 * Inquiry submission — the server half.
 *
 * This module runs only inside a Route Handler (`src/app/api/**`). It is where
 * the polite client-side checks stop being polite: nothing in this file trusts
 * the browser, the shape of the payload, the speed of the caller, or the backend
 * responding.
 *
 * ── Why the browser does not call `bloom-backend` directly ─────────────────
 * Brief §14/§15. Routing the public site's forms through our own API gives us
 * five things at once, none of them achievable from a browser:
 *
 *   * the backend stays private — no CORS entry point for a marketing origin,
 *     no internal service enumerated in a public bundle;
 *   * edge validation and rate limiting in front of the table, so the API keeps
 *     its own limits as a second line rather than the only one;
 *   * a single place to be honest about failure (§64): the visitor's message
 *     either demonstrably reached the inbox, or the response says it did not;
 *   * PII never transits a third-party analytics tool by accident, because the
 *     request we forward is built field by field in `toBackendInquiryPayload()`;
 *   * the backend can change without a redeploy of the site's forms.
 *
 * ── Logging discipline (§51) ───────────────────────────────────────────────
 * Nothing in this file logs, or returns, a name, an email address, a phone
 * number or a message body. What gets logged is a category and a status code.
 * A form submission log line is a leak with a timestamp attached.
 */
import {
  HONEYPOT_FIELD,
  toBackendInquiryPayload,
  toFieldErrors,
  type BackendInquiryPayload,
  type FieldErrors,
  type InquiryChannel,
} from "./schema";

/* ══════════════════════════════════════════════════ Configuration */

/** Backend base URL, server-side only — deliberately not `NEXT_PUBLIC_*`. */
const API_BASE_URL = (process.env.BLOOM_API_BASE_URL ?? "http://localhost:8000/api/v1").replace(
  /\/$/,
  "",
);

/** Optional shared secret; must match `PUBLIC_INQUIRY_INGEST_TOKEN` upstream. */
const INGEST_TOKEN = process.env.BLOOM_INQUIRY_INGEST_TOKEN ?? "";

/** Upper bound on the JSON we are willing to read. The backend's own cap. */
export const MAX_BODY_BYTES = 16 * 1024;

/** How long to wait for the backend before telling the visitor it did not land.
 *  60s accommodates Render cold-starts (~50s) within Vercel Fluid Compute's 5m cap. */
const BACKEND_TIMEOUT_MS = 60_000;

/* ══════════════════════════════════════════════ Per-instance throttle */

/**
 * A deliberately small sliding-window counter.
 *
 * This is best-efforts, per instance, in memory: a serverless deployment has one
 * window per warm container, and a restarted process forgets everything. It is
 * here to stop a determined visitor hammering the form from one tab, and to keep
 * junk away from the backend. The authoritative limit lives in
 * `bloom-backend`'s Redis limiter, keyed on both source address and submitted
 * identity, because that one survives restarts and sees all traffic.
 *
 * `trustedProxies` matters: the key is taken from `x-forwarded-for`, which any
 * client can forge when there is no proxy in front. That is why this limiter
 * never protects anything it would be fatal to bypass.
 */
const windows = new Map<string, number[]>();
const MAX_TRACKED_KEYS = 5_000;

export interface ThrottleRule {
  /** Requests allowed per `windowSeconds`. */
  limit: number;
  windowSeconds: number;
}

export const CONTACT_THROTTLE: ThrottleRule = { limit: 4, windowSeconds: 300 };
export const PARTNER_THROTTLE: ThrottleRule = { limit: 4, windowSeconds: 300 };
// Joining a waitlist is a lighter act than writing a message, and the backend
// already deduplicates by address, so a determined joiner costs us nothing —
// but a bot swarm still gets stopped before it reaches the network call.
export const WAITLIST_THROTTLE: ThrottleRule = { limit: 6, windowSeconds: 300 };

/** Test seam: wipe the counters so unit tests do not leak into each other. */
export function resetThrottleWindows(): void {
  windows.clear();
}

function throttle(key: string, rule: ThrottleRule): boolean {
  const now = Date.now();
  const cutoff = now - rule.windowSeconds * 1000;

  const hits = (windows.get(key) ?? []).filter((seen) => seen > cutoff);
  if (hits.length >= rule.limit) {
    windows.set(key, hits);
    return false;
  }

  // A forged X-Forwarded-For header is an invitation to grow this map without
  // bound. Evicting the coldest window keeps memory flat under that attack: the
  // attacker who varies their fake IP also varies their own window, so they were
  // never going to be caught by this layer anyway.
  if (windows.size >= MAX_TRACKED_KEYS) {
    const oldest = [...windows.entries()].sort((a, b) => (a[1][0] ?? 0) - (b[1][0] ?? 0))[0];
    if (oldest) windows.delete(oldest[0]);
  }

  hits.push(now);
  windows.set(key, hits);
  return true;
}

/**
 * The throttle key. Derived, never stored, never logged: hashing the address
 * means a memory dump or a debug log cannot hand anyone a list of visitor IPs.
 */
function throttleKey(headers: Headers, salt: string): string {
  const forwarded = headers.get("x-forwarded-for");
  const address = (forwarded?.split(",")[0] ?? headers.get("x-real-ip") ?? "unknown").trim();
  return `${salt}:${digest(address)}`;
}

/** Non-cryptographic hash (FNV-1a). Enough for a bucket label. */
function digest(value: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(36);
}

/* ══════════════════════════════════════════════ Request-level guards */

/**
 * Cross-site form POSTs are refused before anything else runs.
 *
 * `Sec-Fetch-Site` is set by the browser and cannot be forged by a page, so
 * `cross-site` means "somebody else's page is trying to make your visitors post
 * here". `Origin`, when present, must agree with the host being asked. A curl
 * request has neither header and is judged only by the validator and the
 * throttle — which is the correct posture, because a script is not a browser and
 * cannot trick one.
 */
export function isCrossSiteRequest(request: Request): boolean {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite === "cross-site") return true;

  const origin = request.headers.get("origin");
  if (!origin) return false;

  try {
    return new URL(origin).host !== new URL(request.url).host;
  } catch {
    return true;
  }
}

export function hasJsonContentType(request: Request): boolean {
  const type = (request.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  return type === "application/json";
}

/* ════════════════════════════════════════════════ Responses to the UI */

/**
 * What the form components are allowed to see.
 *
 * `message` is visitor-facing copy and is chosen so that it never repeats back
 * anything the visitor typed, and never blames them for a failure that is ours.
 */
export interface InquiryResponse {
  ok: boolean;
  code:
    | "accepted"
    | "invalid"
    | "cross_site"
    | "too_large"
    | "unsupported_media_type"
    | "malformed"
    | "rate_limited"
    | "unavailable";
  message?: string;
  fields?: FieldErrors;
}

const COPY = {
  rateLimited:
    "That is more messages than we can take in a few minutes. Please wait a little and try again — your message has not been sent.",
  unavailable:
    "We could not get this through to the Bloom Haven team just now. Nothing you wrote has been lost, but it has not been sent either — please try again in a moment.",
  crossSite: "This form can only be sent from bloomhealth's own pages.",
  tooLarge: "That message is larger than the form can carry. Please shorten it.",
  unsupported: "This form sends JSON. Nothing else is accepted.",
  malformed: "We could not read that submission.",
} as const;

function respond(body: InquiryResponse, status: number): Response {
  // `no-store`: a cached "your message was sent" would be a lie on the next
  // load, and a cached failure would be a discouragement nobody intended.
  return Response.json(body, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

/* ════════════════════════════════════════════════════════ Backend call */

type BackendOutcome =
  | { kind: "accepted" }
  | { kind: "rejected_validation" }
  | { kind: "rate_limited" }
  | { kind: "too_large" }
  | { kind: "unreachable"; reason: string };

/**
 * POST one payload to a `bloom-backend` public ingest path.
 *
 * Never throws: an unreachable backend is a normal operational state, and the
 * caller has to turn it into an honest sentence rather than a stack trace. The
 * `reason` is a status code or an error *class* name — never a response body,
 * which could echo submitted text into our logs.
 */
export async function postToBackend(
  path: string,
  body: unknown,
): Promise<BackendOutcome> {
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (INGEST_TOKEN) headers["x-inquiry-token"] = INGEST_TOKEN;

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(BACKEND_TIMEOUT_MS),
      cache: "no-store",
    });

    if (response.ok) return { kind: "accepted" };
    if (response.status === 422 || response.status === 400) return { kind: "rejected_validation" };
    if (response.status === 429) return { kind: "rate_limited" };
    if (response.status === 413) return { kind: "too_large" };

    return { kind: "unreachable", reason: `status_${response.status}` };
  } catch (error) {
    // `TimeoutError` is what AbortSignal.timeout raises; naming it separately is
    // what lets the docs distinguish "the backend is slow" from "it is down".
    const reason =
      error instanceof DOMException && error.name === "TimeoutError" ? "timeout" : "network";
    return { kind: "unreachable", reason };
  }
}

/**
 * POST one inquiry to `bloom-backend`'s ingest endpoint.
 *
 * Kept as a named wrapper because the docs, tests and the shared-secret story
 * all refer to it by name; the transport itself is the generic `postToBackend`.
 */
export async function submitInquiryToBackend(
  payload: BackendInquiryPayload,
): Promise<BackendOutcome> {
  return postToBackend("/public/inquiries", payload);
}

/* ══════════════════════════════════════════════════════════ Handler */

export interface InquirySchemaLike {
  safeParse(value: unknown):
    | { success: true; data: Record<string, unknown> & { [HONEYPOT_FIELD]?: string } }
    | { success: false; error: import("zod").ZodError };
}

/**
 * A non-inquiry destination for the shared pipeline — what the waitlist uses.
 *
 * `buildPayload` is the visitor-facing contract: it must pick the fields out of
 * the parsed form value by name, exactly like `toBackendInquiryPayload`, so
 * nothing a form gains by accident rides along to the backend.
 */
export interface BackendOverride {
  /** Path under `API_BASE_URL`, e.g. `/public/waitlist`. */
  path: string;
  buildPayload: (parsed: Record<string, unknown>) => unknown;
}

/**
 * The whole pipeline, shared by `/api/contact`, `/api/partner-inquiry` and
 * `/api/waitlist`.
 *
 * Order is the order of cost: reject a cross-site POST (free), reject a wrong
 * content type (free), reject an oversized body before reading it (free), throttle
 * (one hash), then parse, validate and only then make a network call. A spammer
 * should never reach the database, and should never make us do the expensive
 * thing first.
 */
export async function handleInquirySubmission(
  request: Request,
  options: {
    channel: InquiryChannel | "website_waitlist";
    schema: InquirySchemaLike;
    throttle: ThrottleRule;
    backend?: BackendOverride;
  },
): Promise<Response> {
  const { channel, schema, throttle: rule } = options;

  if (isCrossSiteRequest(request)) {
    return respond({ ok: false, code: "cross_site", message: COPY.crossSite }, 403);
  }

  if (!hasJsonContentType(request)) {
    return respond(
      { ok: false, code: "unsupported_media_type", message: COPY.unsupported },
      415,
    );
  }

  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > MAX_BODY_BYTES) {
    return respond({ ok: false, code: "too_large", message: COPY.tooLarge }, 413);
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return respond({ ok: false, code: "too_large", message: COPY.tooLarge }, 413);
  }

  if (!throttle(throttleKey(request.headers, channel), rule)) {
    // Category only. No address, no content, nothing an analyst could join back
    // to a person (§51).
    console.warn(`[inquiry] throttled channel=${channel}`);
    return respond({ ok: false, code: "rate_limited", message: COPY.rateLimited }, 429);
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(raw);
  } catch {
    return respond({ ok: false, code: "malformed", message: COPY.malformed }, 400);
  }

  const parsed = schema.safeParse(parsedBody);
  if (!parsed.success) {
    return respond(
      { ok: false, code: "invalid", fields: toFieldErrors(parsed.error) },
      422,
    );
  }

  const submission = parsed.data;

  if (submission[HONEYPOT_FIELD]?.trim()) {
    // A bot that is told it failed learns how to stop filling the field. A bot
    // told it succeeded moves on. Same bytes as a real acceptance.
    console.info(`[inquiry] discarded honeypot submission channel=${channel}`);
    return respond({ ok: true, code: "accepted" }, 200);
  }

  const outcome = options.backend
    ? await postToBackend(options.backend.path, options.backend.buildPayload(submission))
    : await submitInquiryToBackend(
        toBackendInquiryPayload(
          submission as never,
          channel as InquiryChannel,
        ),
      );

  switch (outcome.kind) {
    case "accepted":
      return respond({ ok: true, code: "accepted" }, 200);
    case "rate_limited":
      return respond({ ok: false, code: "rate_limited", message: COPY.rateLimited }, 429);
    case "too_large":
      return respond({ ok: false, code: "too_large", message: COPY.tooLarge }, 413);
    case "rejected_validation":
      // The backend disagreed with our schema. Report it as ours: the visitor did
      // nothing wrong, and telling them to "check the form" when our two layers
      // disagree would be passing the buck to the least powerful person in the
      // room. A distinct log category is what an operator needs to find it.
      console.error(`[inquiry] backend rejected a locally valid submission channel=${channel}`);
      return respond({ ok: false, code: "unavailable", message: COPY.unavailable }, 502);
    case "unreachable":
      console.error(`[inquiry] backend unreachable channel=${channel} reason=${outcome.reason}`);
      return respond({ ok: false, code: "unavailable", message: COPY.unavailable }, 503);
  }
}
