# Public Lead Capture Architecture

A **lead** on this site is a message from a visitor that the Bloom Haven team has to
read. It is not a patient, not a provider account, not an appointment, and not a
clinical record — and the whole design of this pipeline exists to keep those two
categories from merging, because a public form is the easiest place in the world to
let them merge.

Brief §35: this system captures `contact inquiry`, `partnership inquiry` and (later,
only if legitimately supported) `newsletter subscription`. It never creates accounts,
never books care, never touches health data.

This document covers the end-to-end flow, the three tiers of validation, storage,
the staff inbox, privacy rules, retention, and what is deliberately not built.

## The flow

```text
Visitor
   ↓  /contact  or  /partners                    ( /waitlist for the launch list )
Form (Client Component leaf; page itself is a Server Component)
   ↓  zod — the same schema object the server will use
POST /api/contact | /api/partner-inquiry | /api/waitlist   (Next Route Handler, Node runtime)
   ↓  cross-site → content-type → size → throttle → parse → validate → honeypot
toBackendInquiryPayload() / toBackendWaitlistPayload()  +  X-Inquiry-Token
   ↓
POST {BLOOM_API_BASE_URL}/public/inquiries  |  /public/waitlist     (FastAPI)
   ↓  ingest token → JSON+size → IP limit → pydantic → email-identity limit → honeypot
public_inquiries table  (status = new)  |  waitlist_signups table
   ↓
bloomdashboard  /inquiries  |  /waitlist  (admin read + triage)
   ↓
A human replies from the inbox to the address the visitor typed
```

There is **no email delivery and no CRM write** anywhere in this path, because no
verified mail infrastructure exists (see `docs/CONTACT.md` → the DNS measurement).
The database is the destination, the dashboard is the inbox, and the response a
visitor gets is only ever as strong as that chain. If a real mail provider is wired
up later it becomes an additional destination, not a replacement for the record.

### Why the browser does not call FastAPI directly

Brief §14/§15. Routing through our own API gives five things at once, none
achievable from a browser:

- the backend stays private — no CORS entry point for a marketing origin, and no
  internal service enumerated in a public bundle;
- edge validation and rate limiting in front of the table, so the API's own limits
  are a second line rather than the only one;
- one place to be honest about failure (§64): either the message demonstrably
  reached the inbox, or the response says it did not;
- PII cannot accidentally transit a third-party analytics tool, because the
  forwarded body is constructed field by field;
- the backend can change without redeploying the site's forms.

## The three channels

| Channel | Page | Form | Endpoint | `channel` value | Table |
| --- | --- | --- | --- | --- | --- |
| General | `/contact` | `ContactForm` | `POST /api/contact` | `website_contact` | `public_inquiries` |
| Partnership | `/partners` | `PartnerInquiryForm` | `POST /api/partner-inquiry` | `website_partner` | `public_inquiries` |
| Waitlist | `/waitlist` | `WaitlistForm` | `POST /api/waitlist` | `website_waitlist` | `waitlist_signups` |

Same pipeline, different schema and a different `channel` — which is what lets the
team filter "this came from a provider" without a second endpoint, a second table, or
a duplicated set of guards. The guards themselves live in one function
(`handleInquirySubmission`); the waitlist reaches it with an optional `backend`
override so its payload goes to `/public/waitlist` instead of `/public/inquiries`.

The waitlist has its **own table** rather than a row in `public_inquiries` because
the contract is different: an inquiry demands an answer, a waitlist entry demands an
invitation, and `public_inquiries` requires a 10–5000 character `message` by check
constraint. Inventing a filler message to reuse that table would violate "reject,
never sanitise." The waitlist therefore has **no free-text field at all** — `interest`
is a product choice (which app), never a clinical topic, so the table cannot become a
shadow medical record. Re-joining with the same email is idempotent: the existing row
is returned untouched, the acknowledgement is byte-identical.

Partnership capture has its own pathway because its fields are genuinely different
(brief §33): organisation, organisation type and the shape of collaboration. Both
forms live **on** their page rather than behind a redirect, so a provider is not asked
to fill in a general form and pick "partnership" from a dropdown.

### Partner-specific fields

| Field | Limit | Notes |
| --- | --- | --- |
| `organization` | 2–150, no line breaks | practice / pharmacy / laboratory name |
| `organizationType` | 2–50 | from `ORGANIZATION_TYPES` in `src/content/partnership.ts` |
| `partnershipInterest` | 2–80 | from `PARTNERSHIP_INTERESTS`, each with a `detail` sentence describing what would actually happen next |

Upstream these three are length-capped free text rather than an invented taxonomy: the
option labels are owned by web configuration and marketing should be able to reword a
dropdown without redeploying a service.

### Lead is not an application

`NOT_AN_APPLICATION_NOTICE` (`src/content/partnership.ts`) is rendered next to the
submit button, not in a footnote (§38). Nobody is verified by submitting this form.
Consequently the form asks for no licence numbers, no registration documents, no
patient lists, no credentials — and the page says why. Partner onboarding, where it
exists, is the Bloom Partner app's job (§63); the website names that app and states
its real availability rather than implying an onboarding flow that does not exist.

## Validation in three tiers

| Tier | Where | Authority |
| --- | --- | --- |
| 1 | `src/lib/inquiry/schema.ts` in the form | courtesy — inline errors before a round trip |
| 2 | the same schema object in the Route Handler | ours; a curl request is judged exactly like a form |
| 3 | `bloom-backend/app/modules/inquiries/schemas.py` | last line before the table |

Tiers 2 and 3 are not duplication, they are defence in depth: tier 2 can change with
the UI, tier 3 protects the table no matter who else learns about it. The single
mapping point (`toBackendInquiryPayload`) makes a rename a one-line change with a
failing test rather than a silent 422 in production.

Backend rules worth knowing (§12, §57):

- `extra="forbid"` — an unexpected column cannot be smuggled in, and a typo on the web
  side fails loudly in tests instead of being dropped quietly.
- **Reject, never sanitise.** Control characters, CR/LF and non-path `source_path`
  raise validation errors rather than being silently rewritten. What reaches the
  database is what the validator accepted.
- No device or network identifiers on any schema: no IP, user agent, cookie, referrer
  or fingerprint. Rate limiting uses a transient value inside Redis and never
  persists it.
- `message` is the only unstructured field, and it is capped at 5000 characters by
  both Pydantic and a database `CheckConstraint`.

## Security

| Control | Implementation |
| --- | --- |
| Request size | 16 KiB, on `Content-Length` **and** on the read text (both tiers) → 413 |
| Content type | JSON only → 415 |
| CSRF posture | endpoint is stateless: `Sec-Fetch-Site` + `Origin` host agreement, no cookies read or set, so there is no state to forge (§25) |
| Rate limit — web | 4 per 5 min per channel, sliding window, keyed on a hash of the source address; best-efforts, per instance |
| Rate limit — backend | Redis, **two** keys: 5 per 5 min per source address **and** 3 per hour per submitted email. Authoritative, survives restarts |
| Honeypot | `company_website`, hidden, `tabindex="-1"`; a filled trap is acknowledged exactly like a success and persisted nowhere, at both tiers |
| Ingest secret | `BLOOM_INQUIRY_INGEST_TOKEN` → `X-Inquiry-Token`, checked against `PUBLIC_INQUIRY_INGEST_TOKEN` when set |
| Injection | no template concatenation, no HTML rendering of submitted text, no `\r\n` in short fields, response headers never echo user input |
| Error leakage | visitor sees copy; internal status codes and categories go to logs, never to the browser (§21) |
| Attachments | none, anywhere (§56) — no document, ID, prescription or record upload |

Response shapes never explain **which** check fired. A 429 says "try again shortly";
a rejected honeypot says "thank you". Telling a spammer which gate caught them is a
tutorial.

## Privacy

Data minimisation is a design constraint, not a disclaimer (§38, §71). Stored per
record: `name`, `email`, optional `phone`, optional `organization` /
`organization_type` / `partnership_interest`, `message`, `source_path`, plus workflow
columns (`status`, `assigned_to`, `internal_note`, `first_responded_at`).

Never stored, never collected: date of birth, gender, condition, symptom, medication,
diagnosis, patient or national ID, payment credentials, insurance details, IP address,
user agent, referrer, cookie state, fingerprint.

- **Contextual warning** above the message field (`MESSAGE_GUIDANCE`): asks visitors
  not to include symptoms, diagnoses, test results or other health details, states
  that the form is not a clinical record and is not monitored as one, and names where
  to go instead. The one field that could accidentally become a medical record is the
  one we warn people away from.
- **`source_path` stores a path, never a query string.** `/contact?email=x@y.com` is a
  real pattern; storing it would attach a third party's address, or a health question,
  to this visitor's message without either of them knowing (§50).
- **Consent is specific, not blanket** (§40). Submitting is consent to being replied
  to. There is no marketing consent collected here at all, because there is no
  newsletter to consent to — conflating the two would be exactly the "agree to
  everything" language §40 forbids.
- **Analytics carries zero PII.** No field value, no search phrase, no hashed email
  (a hash of an address is still that person's address the moment anyone has a list to
  compare against). Emergency/crisis-link clicks are not tracked at all (§49).
- **Log discipline** (§51): the web side logs `channel` and a failure category. The
  backend logs a record `id` and a status, which are meaningless outside the database.
  A form submission log line is a leak with a timestamp attached.
- **`/privacy` describes exactly this collection.** The page renders the same
  `DATA_COLLECTED` object the form asides print, so the notice cannot drift from the
  fields, and `tests/privacy-disclosure.test.ts` fails if a schema field is added
  without a matching disclosure sentence. It states what is *not* settled — no
  published retention period, no self-service export — rather than implying a policy
  that does not exist (§72, §73).

## Staff inbox (`bloomdashboard`)

Admin-only read and triage over the same table. Registered in `app/main.py` alongside
every other module, prefix `/api/v1`:

| Method & path | Purpose |
| --- | --- |
| `GET /api/v1/public/inquiries` | capture (unauthenticated, guarded as above) |
| `GET /api/v1/inquiries` | list; filters `status`, `inquiry_type`, `channel`; `page`, `page_size` (≤100) |
| `GET /api/v1/inquiries/{id}` | one record |
| `PATCH /api/v1/inquiries/{id}/status` | move it through the workflow |
| `POST /api/v1/public/waitlist` | waitlist capture (same guards, same ingest secret, `waitlist:*` rate-limit namespace) |
| `GET /api/v1/waitlist` | list; filters `status`, `interest`; `page`, `page_size` (≤100) |
| `GET /api/v1/waitlist/{id}` | one signup |
| `PATCH /api/v1/waitlist/{id}/status` | move it through `new → contacted → invited → archived` |

All three staff endpoints require `require_role("admin")`. Unknown filter values are
422 rather than an unfiltered dump.

Workflow states (`InquiryStatus`): `new → in_review → responded → closed`, plus
`archived`. `first_responded_at` is stamped when a record moves to `responded`, so the
team can measure turnaround. It is **not** published as an SLA anywhere.

There is deliberately **no free-text search over `name` / `email` / `message`** in the
staff API: a search box over message bodies turns an inbox into a queryable store of
whatever health information visitors ignored the warning and typed into it. Filter on
structured columns only.

The dashboard UI follows the existing list/table patterns in `bloomdashboard` — no new
component system for one inbox.

## Storage and migrations

- Table `public_inquiries`, created by `alembic/versions/f6a7b8c9d0e1_add_public_inquiries.py`
  (down_revision `e5f6a7b8c9d0`).
- Table `waitlist_signups`, created by `alembic/versions/d5e6f7a8b9c0_add_waitlist_signups.py`
  (down_revision `f7a1c9de2540`). Columns `name`, `email` (indexed), optional `phone`,
  optional `interest`, optional `source_path`, `status`, optional `internal_note` — and
  no message column, because nothing here is ever free text. Model:
  `bloom-backend/app/modules/waitlist/models.py`.
- Indexed on `inquiry_type`, `channel`, `email`, `status`, `assigned_to`,
  `created_at`, plus a composite `(status, created_at)` for the inbox's default
  ordering.
- Check constraints pin `inquiry_type`, `channel`, `status` and the message length, so
  a value that somehow bypassed both validation tiers cannot be written.
- Model: `bloom-backend/app/modules/inquiries/models.py`. Service: `service.py`.

### Retention — unresolved, by design (§71)

No retention policy exists in `bloom-backend` for this table, and picking one in an
engineering change would be inventing an organisational commitment. What is true today:

- Records are kept indefinitely in the primary database until deleted by an admin.
- Nothing is copied to a third-party service.
- A deletion request can be honoured by an admin against `email` — the only identifier
  we hold that a visitor can quote back to us.

**Needs an owner decision before launch**: how long inquiries are retained, who may
read them, and what the documented deletion path is. That decision then has to be
mirrored in `/privacy` (see the gap below).

## Verification

| Command | Result |
| --- | --- |
| `npm run typecheck` / `npm run lint` | clean |
| `npm run test` (vitest) | 81 passed, 5 files (adds `tests/waitlist-server.test.ts`) |
| `npm run build` | clean; `/contact`, `/partners`, `/waitlist`, `/faq` and `/privacy` prerendered `○`, the three POST endpoints `ƒ` |
| `pytest tests/test_public_inquiries.py` (backend) | 32 passed |
| `pytest tests/test_waitlist.py` (backend) | 29 passed |
| Browser QA (manual, production build) | 0 horizontal-scroll and 0 overlap findings at 320/390/768/1440; see "Responsive limitation" in `docs/CONTACT.md` for the one residual native-`<select>` truncation at 320px |

- `tests/inquiry-schema.test.ts` — limits, normalisation, injection refusals,
  `sourcePath` shape, honeypot, backend payload mapping.
- `tests/inquiry-server.test.ts` — guard order, every status mapping, honeypot
  silence, throttle behaviour, and that no failure path can produce a false success.
- `tests/waitlist-server.test.ts` — the waitlist leg: payload delivered to
  `/public/waitlist` field by field (no honeypot, no message), closed-list interest
  enforced before the network, and the web/backend interest vocabularies pinned
  against each other.
- `tests/privacy-disclosure.test.ts` — the §72/§73 invariant above: schema fields vs
  the disclosure list, honeypot never disclosed, no link to a route that does not
  exist, banned claims absent from the rendered page.
- `bloom-backend/tests/test_public_inquiries.py` — schema acceptance, `extra=forbid`,
  size limits, both rate limits, honeypot discard, ingest-token enforcement, and
  staff-role authorisation on the three inbox endpoints.

## What is deliberately not built

- **Newsletter subscription.** §36 permits it only with a real mailing system, an
  approved sender, consent handling, unsubscribe, and privacy documentation. None
  exist. A form that says "You're subscribed!" without a subscription system is a
  lie we would be telling twice: to the person, and to whoever reads the table.
- **Lead scoring, CRM sync, marketing automation.** No such infrastructure exists, and
  a scored lead is a step toward treating an inquiry as a healthcare record.
- **Auto-replies.** Nothing confirms receipt by email, because no verified outbound
  channel exists (§19 does not require one).
- **Any operational functionality** from the Patient app, Partner app or admin
  dashboard: no accounts, appointments, records, prescriptions, payments, provider
  operations or audit administration (§2, §88 rules 8–10).

## Known gaps

1. **`/privacy` needs legal review, not engineering wording.** The page now
   describes this collection specifically and shares its disclosure list with the
   forms (§72 satisfied structurally), but it is authored by engineering and labels
   itself as such. Whoever owns legal content has to approve it, extend it to the
   app's data handling, and decide the retention sentence. Until then §73 forbids
   any stronger claim on the page.
2. Retention and deletion ownership, as above (§71).
3. The ingest token is unset on both sides. Set matching values in production so the
   backend endpoint is reachable only by this site's own server.
4. Clinical/legal review of `MESSAGE_GUIDANCE`, `EMERGENCY_GUIDANCE` and every
   healthcare-adjacent answer is still outstanding (§84): engineering must not become
   the source of clinical truth.
