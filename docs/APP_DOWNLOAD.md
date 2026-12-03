# App Download & Discovery Architecture

`/get-the-app` is the acquisition page for the two Bloom mobile products. Its job
is not to sell a download — it is to make sure a visitor leaves knowing which of
the two apps is theirs, what that app really does, and where (or whether) they
can install it.

This document covers the app configuration model, the availability rules that
keep download links honest, the components, the analytics, and the things this
page deliberately does **not** claim. It assumes you have read
[`ARCHITECTURE.md`](../ARCHITECTURE.md) (this site describes Bloom, it does not
operate it) and [`SERVICES.md`](SERVICES.md).

## Principle

**Never improve conversion by creating confusion or by claiming a capability the
apps do not have.**

A wrong download is worse than a lost download: a patient who installs the
professional app, or a clinician who cannot find their workspace, loses an
evening and our credibility at the same time. Every rule below follows from that.

Concretely:

- A download button exists only if a real store listing exists. No placeholders,
  no "soon" links pointed at a search result, no invented app IDs.
- Capability claims are read out of the Flutter codebases, not written from
  ambition. If a screen does not exist, the sentence does not exist.
- The Patient and Partner products are always named, never collapsed into
  "the Bloom app".
- No ratings, review counts, download counts, prices, version numbers or release
  dates, because none of them exist yet.

## Single source of truth

`src/content/apps.ts` is the only module that knows anything about the apps:

| Export | Purpose |
| --- | --- |
| `APPS`, `PATIENT_APP`, `PARTNER_APP` | The two product records |
| `AppProduct` | Model: audience, features, steps, permissions, FAQs, platforms |
| `PlatformAvailability` | `"available" \| "coming-soon" \| "unavailable"` |
| `getAppDownloadUrl(app, platform)` | The only way a component asks "where does this button go?" |
| `getAvailablePlatforms(app)` / `isAppDownloadable(app)` | Availability queries |
| `getQrDestination(app, platform, origin)` | Where a QR points |
| `getAppPagePath(app)` / `getAppPageUrl(app, origin)` | CTA targets (`/get-the-app#patient-app`) |
| `getAppFaqItems()` | Shared by the visible FAQ and the `FAQPage` markup |

Nothing outside this file may contain a store URL. `src/lib/site.ts` used to hold
`APP_STORE_URL` / `PLAY_STORE_URL` with placeholder fallbacks; those constants are
deleted, and `site.ts` now points here instead.

### Environment configuration

```dotenv
NEXT_PUBLIC_PATIENT_IOS_URL=…        # apps.apple.com listing, once published
NEXT_PUBLIC_PATIENT_ANDROID_URL=…    # play.google.com listing, once published
NEXT_PUBLIC_PARTNER_IOS_URL=…
NEXT_PUBLIC_PARTNER_ANDROID_URL=…
```

All four are **unset by default and must stay unset until the listing is live**.
`.env.example` documents them as commented lines so nobody copies a placeholder
into a deployment.

A value is accepted only if it parses as an `https` URL whose host is
`apps.apple.com` / `itunes.apple.com` (iOS) or `play.google.com` (Android).
Anything else is dropped with a build-time console warning. That guard exists so
a mistyped URL, a staging link, or a third-party "get the app" redirect page can
never become a live download button.

## The availability model

Two inputs decide what a visitor sees, and `resolveListing()` combines them into
one invariant: **a store button exists if and only if a verified listing URL
exists.**

| Declared `availability` | Verified URL | Rendered state |
| --- | --- | --- |
| `coming-soon` | none | `coming-soon` |
| `coming-soon` | set | `available` — setting the variable *is* the launch action |
| `available` | none | `coming-soon`, with a build warning — a link to nowhere cannot ship |
| `unavailable` | any | `unavailable`, URL dropped — the explicit "we are not offering this here" override |

`readStoreUrl()` supplies the "verified" half: a value is accepted only if it
parses as an `https` URL whose host is `apps.apple.com` / `itunes.apple.com`
(iOS) or `play.google.com` (Android). Anything else is dropped with a build-time
console warning, so a mistyped URL, a staging link, or a third-party "get the
app" redirect page can never become a live download button.

`AppStoreButtons` then renders exactly one of two things per platform:

| State | Rendering |
| --- | --- |
| `available` | Typographic store badge as a real `<a>`, `target="_blank"`, `rel="noopener noreferrer external"`, tracked |
| `coming-soon` / `unavailable` | Same footprint, dashed border, no anchor, "Coming soon" text — plus a one-line explanation when `showNotes` is on |

The badges are typographic on purpose. The official Apple and Google badge assets
are licensed for use alongside a live listing and we do not have them, so
drawing our own approximation of the Apple logo would be a recreated brand mark
pointing at a store page that does not exist. `AppAvailability` owns the wording
so no component can improvise its own status vocabulary.

**Current state of the world:** neither app is published. Both pubspecs are
`publish_to: "none"`, and the CI pipelines (`bloomhealth/codemagic.yaml`) email
build artefacts to the team instead of uploading to a store. So all four slots
render as `coming-soon`, and the page says so in the hero card, in each section,
and in the FAQ.

## The two products

The records in `apps.ts` were compiled from the Flutter projects in this
repository. When you change a claim on this page, change it against that
evidence.

| | Bloom Haven (patient) | Bloom Partner (professional) |
| --- | --- | --- |
| Repo | `bloomhealth/` | `bloom-partner/` |
| Android id | `com.bloomhealth.app` | `com.bloomhealth.bloom_partner` |
| iOS bundle name | `health.bloom.patient` (URL scheme `bloom`) | none |
| Verified capability areas | appointments, video consultations, pharmacy orders, lab tests, health records, payments, rewards, community, support | availability, appointments, consultations, prescriptions, patient history, earnings/wallet, pharmacy fulfilment, lab samples and results |
| Permissions (Android manifest / iOS plist) | camera, microphone, location, photos, speech recognition (iOS), notifications | camera, microphone, photos |
| Sign-in | phone number + OTP, second verification screen present | provider login + account verification + awaiting-approval states |

Notable non-claims, all of which used to be on this page:

- **"Secure biometric login"** — removed. Neither pubspec contains `local_auth`
  or any biometric dependency.
- **"Available for iOS & Android"** — removed. The builds exist; the listings do
  not.
- **A decorative phone mockup with grey skeleton bars** — removed. It implied
  product UI nobody has shipped.

`AppFeatureGrid` caps each app at six features and puts the remainder in a
plainly-labelled "Also in the app" list, so the headline claims stay the ones we
could verify fastest.

## Components

All in `src/components/app/`.

| Component | Type | Responsibility |
| --- | --- | --- |
| `AppHero` | Server | The two-product distinction + live release-status card |
| `AppSelector` | Client | "Which app is yours?" cards; anchors to each section |
| `PatientAppSection` / `PartnerAppSection` | Server | Named wrappers over `AppProductSection` |
| `AppProductSection` | Server | Audience → features → how it works → platforms → QR → fallback |
| `AppFeatureGrid` | Server | Verified capabilities and secondary list |
| `AppStoreButtons` | Server | Availability-aware badges for one app, both platforms |
| `PlatformSelector` | Client | Device-aware recommendation that never hides a platform |
| `AppAvailability` | Server | The only vocabulary for a platform's state |
| `QRCodeCard` | Client | Scannable destination + the same URL as visible text |
| `AppPrivacySection` | Server | Per-app permissions with reasons, from the manifests |
| `AppFAQ` | Client | Disclosure accordion over `getAppFaqItems()` |
| `AppCTA` / `AppDownloadLink` | Server | Reusable banner and inline link, both app-scoped |
| `TrackedStoreLink` / `TrackedAppLink` | Client | Real anchors with analytics as a side effect |
| `AppPageViewBeacon` | Client | Renders nothing; reports the page view |

`AppCTA` requires `app`, `title`, `description` and `placement` with no defaults.
A component with friendly default copy is how one unverifiable sentence ends up
on twelve pages, and a banner that does not name its product is how a partner
CTA appears in the middle of a patient article.

## CTA placement

Patient CTAs may appear on patient journeys. Partner CTAs appear only where a
professional would be reading.

| Surface | Patient | Partner |
| --- | --- | --- |
| `/` hero, final CTA, footer | Yes (`app="patient"`) | No |
| `/services`, `/services/[slug]` | Yes | No |
| `/resources`, `/resources/[slug]` | Yes | No |
| `/about` | Yes | Link to `/partners` |
| `/contact` | Yes | No |
| `/partners` | No | Yes (`placement="partners-page"`) |
| `/get-the-app` | Yes | Yes, as a first-class section |

Every CTA points at `#patient-app` or `#partner-app`, so the visitor lands on the
section that answers their question rather than at the top of a long page.

## QR codes

`getQrDestination()` returns a store URL when the platform has one, and otherwise
the section of this page for that app. The fallback is a URL we serve and can
verify resolves, which is the requirement a QR code has to meet before we print
one on a poster; it is not a soft landing page, it is the honest one.

Rendering rules: `level="H"` error correction, `#102424` on white, 168px inside a
16px-padded card that acts as the quiet zone, `role="img"` with a label, and the
identical destination printed below as a visible link. QR is hidden below `md`
widths — someone already holding a phone should tap a button, not photograph
their own screen.

## Deep links

Not implemented, deliberately. The patient app registers a custom `bloom://`
scheme (Android intent filter, iOS `CFBundleURLSchemes`), but a custom scheme
cannot be safely offered from a browser: if the app is not installed the visitor
gets an error dialog they cannot recover from, and this site publishes no
`/.well-known/assetlinks.json` or `apple-app-site-association`, so there are no
Android App Links or iOS Universal Links to point at.

Adding them later requires, in order: a published listing, associated domains
configured in both apps, the two association files served from this origin, and
route-level handling inside `go_router` for whatever the link opens. Until all
four exist, no link on this page pretends to open the app.

## Analytics

Privacy-conscious by construction: `app_type`, `platform`, `placement`,
`cta_name` and `page_path` only. Nothing a visitor types, nothing about their
body, nothing that identifies them. The device check in `PlatformSelector` is
read locally, used to reorder one sentence, and never sent anywhere — which is
what keeps it a convenience rather than a fingerprint.

| Event | Fires when |
| --- | --- |
| `app_download_page_view` | The acquisition page mounts (referrer reduced to internal/external/direct) |
| `patient_app_selected` / `partner_app_selected` | A selector card is chosen |
| `app_store_click` / `google_play_click` | A live store badge is tapped (carries `app_type`) |
| `app_download_cta_click` | An inline "see the app" CTA is used |
| `qr_code_view` | A QR card scrolls into view (once) |
| `qr_code_download_click` | The QR's visible destination link is used |
| `patient_app_click` / `partner_app_click` | Reserved for product-level outbound clicks |
| `faq_open` / `faq_close` | An app FAQ toggles |

The funnel is therefore: page view → app selected → (store click | QR view → QR
link click). Events are pushed to `window.dataLayer`; with no tag manager
configured they accumulate in memory and go nowhere, so nothing here is
published as a statistic anywhere on the site.

`utm` parameters are **not** appended to store links yet. Attribution needs a
campaign owner and a documented convention, and reading arbitrary query
parameters into the page would turn a static document into a dynamic one for no
verified benefit. This is a recorded deferral, not an oversight.

## SEO and structured data

The page emits `WebPage`, `BreadcrumbList` and `FAQPage`. The FAQ markup is
generated from `getAppFaqItems()` — the same call the visible accordion uses — so
a crawler can never be told an answer the page does not show.

`SoftwareApplication` is deliberately absent. Its useful properties are an live
`url`, `operatingSystem`, `offers`, `aggregateRating` and
`datePublished`; every one of those except `operatingSystem` would be invented
today, and even a minimal stub risks being rendered as "installable". It gets
added in the same commit that sets the first real store URL.

## Accessibility

- One `h1`; every band is a `<section>` with `aria-labelledby`.
- Availability is text, never colour alone; the badge variants only reinforce.
- Store badges and the "coming soon" placeholders share a footprint, so layout
  does not shift when a listing goes live.
- Touch targets are `min-h-11`/`min-h-12`; the QR's fallback link is a real
  focusable anchor with the site focus ring.
- Accordion follows the existing WAI-ARIA disclosure implementation in
  `ui/Accordion.tsx`; panels stay in the DOM for find-in-page.
- No motion is added on this page — it is a Server Component tree with static
  content, which also means it is fully readable with JavaScript disabled.

## Performance

Statically prerendered (`○` in the build output): no client data fetching, no
screenshot gallery, no video. The QR codes are inline SVG generated at build
time. Client JavaScript is limited to the small leaves above, and the page
contains no `BAILOUT_TO_CLIENT_SIDE_RENDERING` marker — the whole document,
including both app sections and all four QR codes, is present in the HTML.

## Content gaps (blocking a "ready" claim)

1. **Store listings** — none exist. This is the one item that keeps Phase 7
   formally incomplete: the honest states are shipped, the downloads are not.
2. **Real screenshots** — `public/assets/images/mockups/` holds design
   renderings, not captures from a running build, so no gallery ships. Store
   listings will need genuine screenshots anyway.
3. **Device requirements** — no verified minimum iOS/Android version is stated
   anywhere; the iOS deployment targets and `minSdk` have not been signed off as
   product policy.
4. **Notification permission** — `firebase_messaging` is a dependency in both
   apps, but neither manifest declares the runtime notification copy, so the
   permission list omits it rather than guessing.
5. **Waitlist / notify-me** — no backend exists, so the page offers contact
   instead of a form that would collect email addresses into a void.
6. **Launch copy** — the "coming soon" sentences are written to be replaced by
   the availability copy in the same PR that sets the first URL.

## Adding or changing a platform

1. Publish the listing, then set the matching `NEXT_PUBLIC_*` variable in the
   deployment environment. That alone turns the button, the QR destination, the
   status card and the availability sentences on — no source edit required.
2. If the listing has a different name than `App Store` / `Google Play`, change
   `storeName`; every label, sentence and alt string reads it.
3. Set the record's `availability` to `"available"` to match the declared intent
   (cosmetic — the resolver already treats the URL as authoritative), or to
   `"unavailable"` if the listing exists but should not be offered here.
4. Update Content gaps above, and the "coming soon" sentences in
   `availabilityCopy()` / the FAQ answers once all four slots are live.

Nothing else on the site needs editing: the buttons, QR destinations, status
card, FAQ answers and analytics properties all derive from the record.

**Build-cache note:** the prerendered HTML is keyed on source files, not on
`NEXT_PUBLIC_*` values. Changing only an environment variable can serve a stale
prerender, so a listing rollout needs a clean build (`rm -rf .next && npm run
build`) — or the platform's own cache invalidation.

## Testing

- `npm run typecheck`, `npm run lint`, `npm run build` must pass.
- Assert the built HTML of `/get-the-app` contains both section ids, four QR
  cards, and zero occurrences of `apps.apple.com` / `play.google.com` while no
  listing is configured — that grep is the regression test for the placeholder
  bug this phase removed.
- Assert no page in `.next/server/app/*.html` contains a store URL until one is
  deliberately configured.
- With a listing configured (local environment only, then a clean build), verify
  the badge becomes a real anchor, the QR destination switches, and the status
  card updates — and that the other three slots stay honestly "coming soon".
- Verified on this commit: setting `NEXT_PUBLIC_PATIENT_ANDROID_URL` produced
  four Google Play anchors on `/get-the-app` and left iOS and both Partner
  slots as `coming-soon`; `NEXT_PUBLIC_PATIENT_IOS_URL=https://example.com/fake`
  was rejected with a build warning.
