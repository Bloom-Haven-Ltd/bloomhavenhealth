import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  handleInquirySubmission,
  resetThrottleWindows,
  WAITLIST_THROTTLE,
} from '@/lib/inquiry/server';
import { HONEYPOT_FIELD } from '@/lib/inquiry/schema';
import { waitlistSchema, toBackendWaitlistPayload } from '@/lib/waitlist/schema';
import { WAITLIST_INTERESTS } from '@/content/waitlist';

/**
 * The waitlist leg of the shared route-handler pipeline.
 *
 * `inquiry-server.test.ts` already audits the guards themselves; this file
 * proves the two things that are specific to the waitlist: the payload is
 * delivered to `/public/waitlist` (not the inquiries endpoint), and the
 * backend body is built field by field — no message, no honeypot, only the
 * closed-list interest.
 */

const VALID = {
  name: 'Kofi Asante',
  email: 'kofi@example.com',
  phone: '',
  interest: 'patient_app',
  [HONEYPOT_FIELD]: '',
};

let ipCounter = 0;
function nextIp() {
  ipCounter += 1;
  return `198.51.100.${ipCounter}`;
}

function makeRequest(body: unknown, headers: Record<string, string> = {}): Request {
  const raw = typeof body === 'string' ? body : JSON.stringify(body);
  return new Request('https://bloomhealth.com/api/waitlist', {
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
    channel: 'website_waitlist',
    schema: waitlistSchema,
    throttle: WAITLIST_THROTTLE,
    backend: {
      path: '/public/waitlist',
      buildPayload: (parsed) => toBackendWaitlistPayload(parsed as never),
    },
  });
}

beforeEach(() => {
  resetThrottleWindows();
  ipCounter = 0;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('the waitlist leg of the pipeline', () => {
  it('posts the mapped payload to /public/waitlist', async () => {
    // The spy records the request it was handed, so the assertions below read
    // the actual call rather than casting a blind `as [string, RequestInit]`
    // over `mock.calls`. The URL is `server.ts`'s default base: vitest does not
    // load `.env.local`, and the base is captured at module import anyway.
    let calledUrl = '';
    let calledInit: RequestInit | undefined;
    const fetchSpy = vi.fn(async (url: string, init: RequestInit) => {
      calledUrl = url;
      calledInit = init;
      return Response.json({ success: true });
    });
    vi.stubGlobal('fetch', fetchSpy);

    const response = await handle(makeRequest({ ...VALID, phone: '+233 24 123 4567' }));
    expect(response.status).toBe(200);

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(calledUrl).toBe('http://localhost:8000/api/v1/public/waitlist');
    const body = JSON.parse(calledInit!.body as string);
    expect(body).toEqual({
      name: 'Kofi Asante',
      email: 'kofi@example.com',
      phone: '+233241234567',
      interest: 'patient_app',
    });
    // Nothing that is not on the contract may ride along — least of all the
    // honeypot or a free-text field a visitor could describe symptoms in.
    expect(body).not.toHaveProperty(HONEYPOT_FIELD);
    expect(body).not.toHaveProperty('message');
  });

  it('discards a honeypot submission with a byte-identical acceptance', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const response = await handle(makeRequest({ ...VALID, [HONEYPOT_FIELD]: 'http://spam.example' }));
    expect(response.status).toBe(200);
    expect((await response.json()).code).toBe('accepted');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('rejects an interest outside the closed product list, before the network', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const response = await handle(makeRequest({ ...VALID, interest: 'sti_testing' }));
    expect(response.status).toBe(422);
    const body = await response.json();
    expect(body.fields).toHaveProperty('interest');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('accepts a signup with only the two required fields', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ success: true })));

    const response = await handle(makeRequest({ name: 'Ama M', email: 'ama@example.com' }));
    expect(response.status).toBe(200);
  });

  it('reports the backend being unreachable as an honest failure, never a false success', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('boom', { status: 500 })));

    const response = await handle(makeRequest(VALID));
    expect(response.status).toBe(503);
    expect((await response.json()).ok).toBe(false);
  });
});

describe('the two vocabularies cannot drift', () => {
  it('the content list carries exactly the backend Literal values', () => {
    // Mirrors `bloom-backend/app/modules/waitlist/schemas.py`:
    // Literal["patient_app", "partner_app", "both", "curious"].
    expect(WAITLIST_INTERESTS.map((i) => i.value).sort()).toEqual([
      'both',
      'curious',
      'partner_app',
      'patient_app',
    ]);
  });

  it('the payload builder drops blank optionals instead of storing empty strings', () => {
    const parsed = waitlistSchema.parse({
      name: 'Ama Mensah',
      email: 'ama@example.com',
      phone: '   ',
    });
    expect(toBackendWaitlistPayload(parsed)).toEqual({
      name: 'Ama Mensah',
      email: 'ama@example.com',
    });
  });
});
