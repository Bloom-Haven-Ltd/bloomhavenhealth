# FAQ Experience Architecture

`/faq` is a help surface, not a marketing surface. Its value is measured in support
requests that never happen, and it earns that value by answering only what the
product can actually stand behind.

This document covers the content-governance rule that gates every answer, the
content model, categories, the search and filter behaviour, the accordion's
accessibility contract, structured data, analytics, and the publishing process. It
assumes you have read [`ARCHITECTURE.md`](../ARCHITECTURE.md) and
[`docs/CONTACT.md`](CONTACT.md) (the fallback journey from an unanswered question
leads there).

## Principle

**Every answer must be verifiable from something that already exists — a file in
this repository, a module in `bloom-backend`, a rule in the Flutter apps, or a
recorded measurement.**

Brief §31 and §74. Each `FaqItem` therefore carries a `source` field naming that
evidence. It is never rendered to visitors; it is what lets a reviewer re-check the
claim in a minute rather than an afternoon, and it is what makes an optimistic
sentence impossible to slip in: "we are working on insurance" has no source, so it
cannot be written down.

When a `source` path points at code that moves, the honest response is to **delete
the question**, not to reword it optimistically.

### Claims removed from this file's predecessors

| Gone | Why |
| --- | --- |
| "stored on encrypted servers" | no encryption-at-rest configuration in `bloom-backend` to point at |
| "working on insurance partnerships" | no insurance module exists in `app/modules` |
| "for people aged 18-35" | no age gate in either Flutter app or in the API schemas |
| "HIPAA / GDPR compliant" | a compliance assertion is a legal statement, not a feature (§73) |
| "fully pseudonymous profiles" | accounts are created with a phone number, which is not pseudonymous |

## Content model

`src/content/faq.ts` is the single source of truth. The visible accordion and the
page's `FAQPage` JSON-LD are both generated from the same `FAQ_ITEMS` array, so
structured data can never advertise an answer the page does not show — the invariant
Phase 7 established for the app-download FAQ.

```ts
interface FaqItem {
  id: string;            // stable, URL-safe: accordion value + deep-link target
  category: FaqCategoryId;
  question: string;
  answer: string;        // 2–4 plain sentences, no marketing voice
  keywords?: string[];   // extra match words ("reschedule" → care)
  source: string;        // evidence; never rendered, never sent to the browser
}
```

| Export | Purpose |
| --- | --- |
| `FAQ_ITEMS`, `FAQ_CATEGORIES`, `FAQ_PAGE_PATH` | the library and its taxonomy |
| `getFaqByCategory()`, `getFaqCategoryCounts()` | grouping, and the counts on the filter chips |
| `getFaqById()` | deep links |
| `toSearchableFaqItems()` | the client shape — everything except `source` |
| `normalizeFaqText()`, `searchFaq()` | the one matching rule, shared by prerender and interaction |
| `getFaqJsonLd()` | `FAQPage` schema generated from the same array |

## Categories

Six, all of them mapped to real functionality (brief §26 lists nine candidates;
telehealth, getting-started technical and "services" collapsed where the questions
were not distinguishable — an empty or single-question category is noise):

| Category | Label | Questions |
| --- | --- | --- |
| `getting-started` | Getting started | 3 |
| `care` | Care & appointments | 4 |
| `privacy` | Privacy & your data | 3 |
| `payments` | Payments | 3 |
| `providers` | For providers | 3 |
| `website` | This website | 2 |

18 questions total. `getFaqCategoryCounts()` derives the chip counts, so adding a
question updates the filter rail without a second edit.

## Rendering

`/faq` is a **Server Component** and prerenders (`○` in the build output). Every
question and answer is in the first HTML response, because the two readers most
likely to need a help page are a crawler indexing the answers and a person on a slow
connection with JavaScript blocked. Brief §67 forbids making the whole page
`"use client"`.

Interactivity is confined to `FaqExplorer`, a client leaf that filters the
already-rendered list. It never re-derives content — it decides visibility.

### Search and URL state

`/faq?q=telehealth&category=care` is a shareable, bookmarkable state (§29).

The implementation deliberately avoids `useSearchParams()`. That hook opts the route
into client-side rendering, which would strip the answers out of the prerendered
HTML — the exact failure this page exists to prevent, and the same trap already
recorded for `/resources`. Instead the component reads location through a small
`useSyncExternalStore` subscription over `popstate`, and writes it with
`history.replaceState` (subscribers are notified by hand, because `replaceState`
fires no event). A filtered view is therefore:

- present in the URL, so it can be shared and survives reload;
- reachable by deep link — `?__hash=` carries an item id so `/faq#prescriptions-and-labs`
  style links still resolve through the same parser;
- produced without a router round trip and without a `setState` inside an effect.

Search is a synchronous filter over 18 items, so there is no index and no network
call. Matching is case- and punctuation-insensitive and whitespace-collapsed, so
"re-schedule", "Reschedule" and "RESCHEDULE" find the same question, and folding is
character-by-character rather than a regex substitution a visitor's input could
break out of. **Every term must match** — "cancel prescription" does not hit a
question about cancelling alone, because the visitor is asking about the combination.

`haystack` is pre-normalised on the server so the browser does not re-fold the whole
library on every keystroke, and so the matching rule lives in exactly one place for
both the prerendered document and the interactive filter.

### No results

The empty state is a designed outcome, not a gap (§64): it says no questions match,
offers **Clear search**, and offers **Ask us directly** into `/contact`. A reader who
has run out of FAQs is the reader most worth routing to a human.

## Accordion accessibility

Brief §28: no `<div onClick>` accordions.

| Contract | Implementation |
| --- | --- |
| Disclosure semantics | a real `<button aria-expanded>` per question, `aria-controls` → the panel id |
| Heading structure | question wrapped in a heading, sections wrapped in `section aria-labelledby` per category |
| Group labelling | filter rail is a labelled set of `aria-pressed` chips; search sits in `role="search"` |
| Result announcements | a `aria-live="polite"` count line, so filtering is announced without moving focus |
| Keyboard | native button behaviour; visible focus ring; logical order (verified in QA) |
| Deep link | stable `id` per item doubles as the target |

`aria-expanded` is present in the prerendered HTML (19 occurrences on the built
page), so a screen reader reading the static document gets the same structure.

## Health-safety of answers

Brief §32. No answer diagnoses, prescribes or triages. Where a question touches
symptoms or urgency, the answer gives general orientation and names the pathway —
the app, a pharmacist, a clinic — and the emergency block uses verified copy from
`src/content/contact.ts` (`EMERGENCY_GUIDANCE`: Ghana's national 112, defer to local
emergency numbers elsewhere, Befrienders Worldwide for crisis lines). Nothing is
invented, and the page states plainly that Bloom Haven is not an emergency service.

## Structured data

`FAQPage` from `getFaqJsonLd(SITE_URL)`, plus a `BreadcrumbList`. Eligibility is met
honestly: the schema is generated from the same items the page renders, and the
`source` evidence field stays on the server so it is never serialised to the browser.
No `aggregateRating`, no review counts, no `Physician`/credential markup (§47).

## Analytics

`faq_question_open`, `faq_question_close`, `faq_search`, `faq_category_filter`,
`faq_clear_search`, `faq_contact_cta_click`.

**The text of a FAQ search is never sent.** Only `result_count` travels. A question
typed into this box can be "do I need to stop taking metformin…" — that is health
information, and §49 forbids forwarding it to an analytics provider. Same rule the
resource search already follows. Category events carry the category id and the
result count, nothing else.

## Publishing process

1. Write the question in the visitor's words.
2. Answer in 2–4 sentences, present tense, no marketing voice, no promise.
3. Add the `source` — a repository path, a backend module, or a dated measurement.
   If you cannot name one, the question does not publish.
4. Choose the category; add `keywords` for synonyms a reader might type.
5. Check the four questions that gate accuracy (§74): does the feature exist today;
   is the wording current; does it match the Patient app; does it match the Partner
   app and the backend?
6. If the answer could be read as medical advice, or touches emergency routing,
   compliance, or a capability claim — **it needs clinical or legal review before
   merging.** Engineering is not the source of clinical truth (§84).
7. `npm run test && npm run build` — the FAQ tests assert the content invariants;
   the build asserts `/faq` is still prerendered.

Verified content is the site-wide policy, and the FAQ is where it bites hardest: an
invented answer here is a false promise about healthcare.

## Tests

- `tests/faq.test.ts` — content integrity (every item's category exists, ids unique
  and URL-safe, **every answer backed by a non-empty `source`**, category counts sum
  to the library), the matching rule (`normalizeFaqText` folding, hyphen vs space,
  multi-term `searchFaq` AND semantics, no-match case), `toSearchableFaqItems`
  stripping the reviewer-only `source` from the client payload, and `getFaqJsonLd()`
  producing one `Question` per visible item with answers pointing at the exact
  anchors the page renders.

## Known gaps

1. Some answers describe app behaviour as it exists in the Flutter codebases. When
   the apps ship to stores, the "which platforms" and "is it live" answers need
   re-checking against `src/content/apps.ts` in the same change.
2. There is no CMS. Content lives in a typed module, which is correct for a
   verified-only policy (a non-technical editor could not add a `source`), and means
   every content change is a code review. That tradeoff is intentional.
