# Contact Experience Architecture

`/contact` is the one place on this site that promises a human will read something.
Its job is therefore narrow: let a visitor ask a question about Bloom Haven, the
apps, this website, or working with us — and route it into an inbox that exists —
without inviting them to write into a public form anything they would not say to a
stranger.

This document covers the contact-channel verification rule, the content model, the
form and its components, the API contract, validation, protection, the response
copy, analytics, and what this page deliberately does **not** offer. It assumes you
have read [`ARCHITECTURE.md`](../ARCHITECTURE.md) (this site describes Bloom, it
does not operate it) and
[`docs/LEAD_CAPTURE.md`](LEAD_CAPTURE.md) (the shared pipeline).

## Principle

**A contact channel appears on this site only when it is verified to work.**

An address that bounces is worse than no address. The visitor who emails a dead
mailbox believes they have asked for help; that belief is the damage, and it is
invisible to us. So the rule is inherited from Phase 7's store-URL invariant, and
applied to something that matters more:

- No placeholder, no "example@", no guess, no fallback to an unverified address.
- A channel is switched on by an operator setting an environment variable. Setting
  it **is** the verification step.
- Until then the page says plainly that the form is how to reach us.

### The measurement behind it (taken 2026-09-29, Google DNS-over-HTTPS)

| Domain | Record | Meaning |
| --- | --- | --- |
| `bloomhealth.com` | `MX "0 ."` | RFC 7505 null-MX: the domain refuses **all** inbound mail. Nothing sent here is ever delivered. |
| `bloomhealth.com` | `TXT "v=spf1 -all"` | No host on the internet may send as this domain. |
| `bloomhavenhealth.com` | NXDOMAIN | Does not resolve. It appears only as a made-up API host in a `bloom-partner` test fixture. |
| `mybloomhaven.com` | `MX …protection.outlook.com` | A real, mail-enabled Microsoft 365 domain used operationally — but no specific mailbox (`support@`, `hello@`) has been confirmed to exist there. |

The two addresses this site used to print (`support@bloomhealth.com`,
`partners@bloomhealth.com`) were therefore provably undeliverable. They are gone,
along with the "within two working days" promise that no code or document ever
supported.

## Single source of truth

`src/content/contact.ts` is the only module that knows anything about reaching us.
Every mailto, dropdown, warning block and success message reads from it.

| Export | Purpose |
| --- | --- |
| `SUPPORT_EMAIL`, `PARTNERS_EMAIL` | `null` unless the matching env var is set and looks like an address |
| `getContactChannels()` / `getAvailableContactChannels()` | The channel list, and the rendered subset |
| `CONTACT_FORM_PATH`, `PARTNER_INQUIRY_PATH`, `INQUIRY_INBOX_ROUTE` | Paths, including the staff inbox route used only in internal docs |
| `INQUIRY_TOPICS`, `InquiryTopic`, `getTopicLabel()` | The controlled topic taxonomy (wire values bound to the backend enum) |
| `INQUIRY_LIMITS` | Field limits, stated once for client and server |
| `RESPONSE_EXPECTATION` | What we say instead of an SLA |
| `MESSAGE_GUIDANCE` | The health-data warning above the message field |
| `DATA_COLLECTED` | Plain-language list of what a submission keeps — `items` on `/contact`, `items + partnerItems` on `/partners` and on `/privacy` |
| `EMERGENCY_GUIDANCE` | Verified emergency and crisis-support copy |

### Turning a real address on

```env
NEXT_PUBLIC_SUPPORT_EMAIL=support@<verified-domain>
NEXT_PUBLIC_PARTNERS_EMAIL=partners@<verified-domain>
```

Both are `NEXT_PUBLIC_*` because they are printed into the page. An unset variable
renders **nothing** — not a disabled link, not a hint that something is missing. A
misconfigured value (no `@`, or whitespace) is dropped with a console warning rather
than rendered as a broken link.

## Topic taxonomy

Seven values, and every one of them is something this site can actually route to a
person reading an inbox:

`general` · `partnership` · `business` · `website_feedback` · `app_question` ·
`media_press` · `other`

The values are the wire contract with `InquiryType` in
`bloom-backend/app/modules/inquiries/models.py`; `src/lib/inquiry/schema.ts` types
the enum against `InquiryTopic` so the two cannot drift silently. Labels are written
in the visitor's language ("Something about the apps"), not the inbox's
(`app_question`), and each carries a `hint` that becomes the field's helper text
when chosen.

**There is no medical-emergency, symptom, diagnosis, prescription, appointment or
records topic.** A web form is not a clinical intake, and offering any of those
would invite the exact message nobody is watching. Brief §9, §10, §32, §38.

## Page information architecture

`src/app/faq`-style Server Component; the only JavaScript is the form.

| Order | Section | Note |
| --- | --- | --- |
| 1 | Hero — "We're here to help" | Primary CTA scrolls to the form; secondary actions are Get the app / Explore FAQs |
| 2 | Emergency notice | `EmergencyNotice`, reads `EMERGENCY_GUIDANCE` — deliberately **above** the form (§32) |
| 3 | Choose the route | Topic cards that match a question to a destination (§5) |
| 4 | Verified channels | Rendered from `getAvailableContactChannels()` — the form always, email only when configured |
| 5–6 | The form + what it keeps | `ContactForm`, with `MESSAGE_GUIDANCE` and `DATA_COLLECTED` alongside it |
| 7 | Where to read further | FAQ, services, get-the-app (§61 the contact→FAQ connection lives here) |

Emergency copy is included in the first HTML response, not after hydration: the
reader most likely to need it may be on a bad connection.

`EmergencyNotice` is a statement and one action, not a card grid: guidance on the
left, a single dominant `tel:` button on the right, and the outside-Ghana case as a
line of text under a hairline rule. The confidential-helpline card (Befrienders
Worldwide) is commented out in the component rather than deleted, so restoring it is
an un-comment; it is currently the only outbound crisis-support link the site does
not publish. The panel uses the `error` colour scale — `danger` is not a token in
this design system, and an unknown token produces no CSS at all in Tailwind v4.

## Components

```text
src/components/
├── forms/
│   ├── inquiry-primitives.tsx   # Field / FieldError / FormStatus shared shell
│   ├── ContactForm.tsx
│   └── PartnerInquiryForm.tsx
└── contact/
    ├── ContactPageBeacon.tsx    # renders nothing; reports the page view
    └── EmergencyNotice.tsx
```

`inquiry-primitives` exists so the two forms cannot render the same field state
differently: the label, the helper text, `aria-invalid`, the `aria-describedby`
link to the error, and the polite/error live region are all one implementation.

Fields collected (brief §8): **name**, **email**, **topic**, **message** required;
**phone** optional. Nothing else. There is no file upload anywhere in Phase 8
(§56), no date of birth, no condition, no patient identifier (§38).

## Validation

One Zod schema, executed in two places on purpose:

- **Client** — `contactInquirySchema.safeParse` inside the form, so a visitor gets an
  inline message before wasting a round trip.
- **Server** — the same object inside the route handler, because client validation
  is a courtesy and never a control. Anyone can post to `/api/contact` with curl.

| Field | Rule |
| --- | --- |
| `name` | trimmed, 2–100, no CR/LF |
| `email` | trimmed, 5–254, valid address |
| `phone` | optional; separators stripped, then `+?` and 6–15 digits |
| `topic` | one of the seven enum values (default `general`) |
| `message` | trimmed, 10–5000, no control characters, no bare `\r` |
| `sourcePath` | site path only — `^/[A-Za-z0-9/_.-]{0,198}$`, else dropped |
| `company_website` | honeypot; tolerated, never surfaced, never forwarded |

CR/LF is refused in every short field not because visitors type it, but because a
`\r\n` inside a name is how a value becomes an extra header, an extra row in a CSV
export, or a second line in a log an operator will trust. `sourcePath` rejecting a
query string is a privacy decision, not a quirk: `/contact?email=someone@example.com`
is a real shape on the web, and storing it would attach a third party's address to
this visitor's message.

## API contract

### `POST /api/contact`

- Request: JSON only. `Content-Type: application/json` or **415**.
- Body cap: 16 KiB, checked on `Content-Length` **and** on the read text → **413**.
- Response: `cache-control: no-store` always. A cached "your message was sent" would
  be a lie on the next load.

| Status | `code` | Visitor-facing message |
| --- | --- | --- |
| 200 | `accepted` | success state |
| 422 | `invalid` | per-field messages under each input |
| 403 | `cross_site` | "This form can only be sent from bloomhealth's own pages." |
| 415 | `unsupported_media_type` | "This form sends JSON. Nothing else is accepted." |
| 413 | `too_large` | "That message is larger than the form can carry." |
| 400 | `malformed` | "We could not read that submission." |
| 429 | `rate_limited` | wait-a-moment copy, and states plainly the message was **not** sent |
| 502/503 | `unavailable` | nothing was lost **and** nothing was sent — never a false success |

No GET, no HEAD: a form endpoint that answers a GET invites being crawled, cached or
prefetched by a link scanner.

### Protection order (cheapest first)

Cross-site check → content type → declared size → read size → throttle → parse →
validate → honeypot → backend call. A spammer should never reach the database, and
should never make us do the expensive thing first.

- **Cross-site**: `Sec-Fetch-Site: cross-site` is refused, and an `Origin` whose host
  disagrees with the request host is refused. A curl request has neither header and
  is judged by the validator and the throttle — correct, because a script cannot
  trick a browser.
- **Honeypot**: `company_website`, visually hidden with `tabindex="-1"` (a keyboard
  user never lands on an invisible field). A filled trap is answered with the same
  bytes as a real acceptance — a bot told it failed learns to stop filling the
  field. It is a polite filter, not a security control.
- **Throttle**: sliding window, 4 submissions per 5 minutes per channel, keyed on a
  **hash** of `x-forwarded-for` so a memory dump or debug log cannot hand anyone a
  list of visitor IPs. Best-efforts and per instance; the authoritative limit lives
  in `bloom-backend`'s Redis limiter, which survives restarts and sees all traffic.

### Forwarding to the backend

`toBackendInquiryPayload()` writes the upstream body **field by field** rather than
spreading, so a new form property cannot ride along by accident. `topic` becomes
`inquiry_type`; the honeypot has no column upstream and is dropped here. The browser
never calls `bloom-backend` directly — see `docs/LEAD_CAPTURE.md` for the five
reasons.

## States

| State | Behaviour |
| --- | --- |
| Idle | labels, helper text, `autocomplete` set correctly |
| Submitting | `aria-busy`, submit disabled to stop a double post, rest of page stays usable (§22) |
| Success | a real confirmation panel with Return home / Explore FAQs / Get the app (§20), announced through a `role="status"` live region, focus moved to it |
| Field error | message under the field, `aria-invalid`, `aria-describedby`, counted summary in the live region — never colour alone (§42) |
| Our failure | copy that does not blame the visitor; a 502 is our two layers disagreeing, not their typing (§21) |

Typed text is **preserved on failure**. Losing a drafted paragraph is the most
reliable way to make someone abandon a contact form.

## Analytics

`contact_page_view`, `contact_topic_select`, `contact_form_submit`,
`contact_form_success`, `contact_form_error`, `contact_channel_click`, and
`contact_cta_click` / `app_download_cta_click` on the cross-page CTAs.

An event may say a form was submitted, which topic was chosen, which page it was
on, and whether we succeeded. It may never carry a name, email, phone, message, or
a partial of any of those — not even hashed, because a hashed email is still that
person's address as soon as anyone has a list to compare against (§49, §50).

**Emergency and crisis-support clicks are not tracked at all.** Someone reading
about an ambulance or suicide is having the worst hour of their life; turning that
into a marketing segment is a breach of trust whatever the vendor's privacy policy
says.

CTA links on this and other pages are `<TrackedLink>` (a client leaf) rather than an
`onClick` on a `<Link>` — the pages stay Server Components, and passing a function
into a client component is a build error by design.

## What this page does not offer

- **No newsletter.** Brief §36 allows one only when real mailing infrastructure
  exists. It does not: `bloom-backend` has no email transport (the SendGrid settings
  in `app/config.py` are read by no code path, and `auth/service.py` still carries
  the comment "In production: send email via SendGrid"), no subscriber table, no
  double opt-in, no unsubscribe. Rendering a form would mean collecting addresses we
  cannot keep and cannot honour. If a provider is wired up later, the form goes
  behind an explicit config flag and `/privacy` changes in the same review.
- **No phone number, WhatsApp, or office address.** None is verified. §7 forbids
  inventing them.
- **No response-time promise.** `public_inquiries` records `first_responded_at` so
  the team can *measure* turnaround — not so the website can promise one.
- **No compliance claims.** No HIPAA/GDPR/ISO/“100% secure”/“fully confidential”
  language anywhere (§73).
- **No patient, clinical or payment functionality.** The form cannot book,
  prescribe, report results or access an account; the copy says so and points at
  `/get-the-app` instead (§62).

## Tests

```bash
npm run test          # vitest
```

- `tests/inquiry-schema.test.ts` — limits, email/phone normalisation, CR/LF and
  control-character rejection, `sourcePath` shape, honeypot handling, backend
  payload mapping.
- `tests/inquiry-server.test.ts` — guard order, 415/413/403/429/422 paths, honeypot
  silence, and every backend outcome mapping (429 → 429, 422 → 502, unreachable →
  503, never a false success).
- `tests/privacy-disclosure.test.ts` — the §72/§73 lock: every persisted schema
  field appears in `DATA_COLLECTED` by a term a visitor would recognise, the
  honeypot never does, `/privacy` renders that shared object rather than a
  paraphrase, every link on `/privacy` resolves to a real route in `src/app`, and
  the claims the repository cannot support ("banking-grade", "encrypted servers",
  anonymity, compliance assertions) stay out of the page.

Backend contract, limits and staff endpoints:
`bloom-backend/tests/test_public_inquiries.py` (32 tests) and
`docs/LEAD_CAPTURE.md`.

## Known gaps

1. **`/privacy` is engineering-authored, not legally reviewed.** The page was
   rewritten in Phase 8 to describe this form's collection specifically (§72), and
   its disclosure lists are rendered from `DATA_COLLECTED` so the form and the
   notice cannot drift apart (guarded by `tests/privacy-disclosure.test.ts`). What
   it still is not: legal advice, a Data Protection Agreement, a GDPR notice or a
   HIPAA statement. The page says so itself, and §73 forbids stronger wording until
   whoever owns legal content has reviewed it.
2. Retention for `public_inquiries` is undefined. There is no retention policy in
   the backend to align with, so it is an organisational decision (§71), not a
   default to pick here. `/privacy` states that plainly instead of inventing a
   period.
3. The ingest shared secret is unset on both sides (`BLOOM_INQUIRY_INGEST_TOKEN` in
   this app, `PUBLIC_INQUIRY_INGEST_TOKEN` in the backend). The web side already
   sends `X-Inquiry-Token` when configured; setting matching values in production
   closes the endpoint to any caller besides this site's own server (§16, §25).
4. Verified email addresses remain unset, so only the form channel renders today.

## Responsive limitation (documented, not hidden)

The topic and partner selects are native `<select>` elements, which is the right
choice for keyboard, screen-reader and mobile-wheel input. The tradeoff is that
their rendered value box cannot be sized by CSS: at a 320px viewport the visible
text area is about 185px after the control's `px-4 pr-11` chevron padding, so the
longest option labels ellipsize rather than wrap. Copy was shortened (see
`src/content/contact.ts`, `src/content/partnership.ts`) to fit at 390px and above;
at 320px it is the platform's limit, not a layout bug. No horizontal scroll and no
overlaps occur at 320/390/768/1440 — measured in the Phase 8 browser pass.
