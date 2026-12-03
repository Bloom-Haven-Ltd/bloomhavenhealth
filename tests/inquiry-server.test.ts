import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  CONTACT_THROTTLE,
  handleInquirySubmission,
  isCrossSiteRequest,
  MAX_BODY_BYTES,
  resetThrottleWindows,
} from '@/lib/inquiry/server';
import { contactInquirySchema, HONEYPOT_FIELD } from '@/lib/inquiry/schema';

/**
 * The route-handler pipeline, tested as the plain function it is — which is the
 * whole reason the guards live in `server.ts` rather than inline in a Next
 * `route.ts`.
 *
 * Order of the guards is order of cost, and these tests follow it: a cross-site
 * POST, a wrong content type and an oversized body are refused before anything is
 * read; the throttle is one hash; only then is the payload parsed and a network
 * call made. The assertions that matter most are the ones proving a bad actor
 * never reaches the backend — `expect(fetch).not.toHaveBeenCalled()` is the point
 * of several of these, not an afterthought.
 */

const VALID = {
  name: 'Ama Mensah',
  email: 'ama@example.com',
  phone: '',
  message: 'I could not find the password reset link in the app.',
  topic: 'app_question',
  [HONEYPOT_FIELD]: '',
};

let ipCounter = 0;
function nextIp() {
  ipCounter += 1;
  return `203.0.113.${ipCounter}`;
}

function makeRequest(body: unknown, headers: Record<string, string> = {}): Request {
  const raw = typeof body === 'string' ? body : JSON.stringify(body);
  return new Request('https://bloomhealth.com/api/contact', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': nextIp(),
      ...headers,
    },
    body: raw,
  });
}

function handle(request: Request) {
  return handleInquirySubmission(request, {
    channel: 'website_contact',
    schema: contactInquirySchema,
    throttle: CONTACT_THROTTLE,
  });
}

beforeEach(() => {
  resetThrottleWindows();
  ipCounter = 0;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('request-level guards (before anything is read)', () => {
  it('refuses a cross-site POST with 403', async () => {
    const request = makeRequest(VALID, { 'sec-fetch-site': 'cross-site' });
    const response = await handle(request);
    expect(response.status).toBe(403);
    expect((await response.json()).code).toBe('cross_site');
  });

  it('refuses a non-JSON content type with 415', async () => {
    const request = makeRequest('name=Ama', { 'content-type': 'text/plain' });
    const response = await handle(request);
    expect(response.status).toBe(415);
  });

  it('refuses a body larger than the cap with 413, before parsing it', async () => {
    const huge = 'x'.repeat(MAX_BODY_BYTES + 1);
    const response = await handle(makeRequest(huge));
    expect(response.status).toBe(413);
    expect((await response.json()).code).toBe('too_large');
  });

  it('refuses malformed JSON with 400', async () => {
    const response = await handle(makeRequest('{not valid json'));
    expect(response.status).toBe(400);
    expect((await response.json()).code).toBe('malformed');
  });

  it('isCrossSiteRequest judges by fetch-site and origin agreement', () => {
    expect(isCrossSiteRequest(makeRequest(VALID, { 'sec-fetch-site': 'cross-site' }))).toBe(true);
    expect(
      isCrossSiteRequest(makeRequest(VALID, { origin: 'https://evil.example' })),
    ).toBe(true);
    expect(
      isCrossSiteRequest(makeRequest(VALID, { origin: 'https://bloomhealth.com' })),
    ).toBe(false);
    // No Origin header at all (e.g. curl): judged later by the validator, not here.
    expect(isCrossSiteRequest(makeRequest(VALID))).toBe(false);
  });
});

describe('validation and the honeypot', () => {
  it('returns 422 with per-field messages and never contacts the backend', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const response = await handle(makeRequest({ ...VALID, email: 'nope', name: 'A' }));
    expect(response.status).toBe(422);
    const body = await response.json();
    expect(body.code).toBe('invalid');
    expect(body.fields).toHaveProperty('email');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('acknowledges a honeypot submission as if it succeeded, without forwarding it', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const response = await handle(makeRequest({ ...VALID, [HONEYPOT_FIELD]: 'http://spam.example' }));
    // Same bytes as a real acceptance — a bot learns nothing from a failure here.
    expect(response.status).toBe(200);
    expect((await response.json()).ok).toBe(true);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe('throttle', () => {
  it('lets the configured number through, then returns 429', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 200 })));
    const sameIp = '198.51.100.7';

    let lastStatus = 0;
    // One more than the limit, all from the same address, same window.
    for (let i = 0; i < CONTACT_THROTTLE.limit + 1; i += 1) {
      const response = await handle(makeRequest(VALID, { 'x-forwarded-for': sameIp }));
      lastStatus = response.status;
    }

    expect(lastStatus).toBe(429);
    expect((await (await handle(makeRequest(VALID, { 'x-forwarded-for': sameIp }))).json()).code).toBe(
      'rate_limited',
    );
  });

  it('tracks separate addresses independently', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 200 })));
    const first = '198.51.100.100';
    const second = '198.51.100.101';

    for (let i = 0; i < CONTACT_THROTTLE.limit; i += 1) {
      await handle(makeRequest(VALID, { 'x-forwarded-for': first }));
    }
    // The second address is untouched by the first's window.
    const response = await handle(makeRequest(VALID, { 'x-forwarded-for': second }));
    expect(response.status).toBe(200);
  });
});

describe('backend outcomes map to honest visitor responses', () => {
  it('a backend 200 becomes an accepted success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 200 })));
    const response = await handle(makeRequest(VALID));
    expect(response.status).toBe(200);
    expect((await response.json())).toEqual({ ok: true, code: 'accepted' });
  });

  it('a backend 422 becomes a 502 "we could not get this through", not the visitor\'s fault', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 422 })));
    const response = await handle(makeRequest(VALID));
    expect(response.status).toBe(502);
    expect((await response.json()).code).toBe('unavailable');
  });

  it('a backend 429 becomes a 429', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 429 })));
    const response = await handle(makeRequest(VALID));
    expect(response.status).toBe(429);
  });

  it('an unreachable backend becomes a 503, never a false success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('ECONNREFUSED')));
    const response = await handle(makeRequest(VALID));
    expect(response.status).toBe(503);
    expect((await response.json()).ok).toBe(false);
  });

  it('sets cache-control: no-store on every response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 200 })));
    const response = await handle(makeRequest(VALID));
    expect(response.headers.get('cache-control')).toBe('no-store');
  });
});
