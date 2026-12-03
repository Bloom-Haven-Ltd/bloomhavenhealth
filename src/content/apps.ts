/**
 * Single source of truth for the Bloom Haven mobile apps.
 *
 * Every download button, QR code, availability label and app CTA on the site
 * reads from here — no component is allowed to hardcode a store URL.
 *
 * ── The rule that governs this file (Phase 7 brief §6 / §54) ──────────────
 * A download link only exists if a *real, verified* store listing exists.
 * There are no placeholder URLs and no fallback links to a store page that
 * has not been published. Until a listing is confirmed, the platform renders
 * as `coming-soon` and the UI shows an availability state instead of a button.
 *
 * Store listings are configured per environment through `.env` variables —
 * setting one is the only action needed to turn a store button on:
 *
 *   NEXT_PUBLIC_PATIENT_IOS_URL       https://apps.apple.com/.../id…
 *   NEXT_PUBLIC_PATIENT_ANDROID_URL   https://play.google.com/store/apps/details?id=com.bloomhealth.app
 *   NEXT_PUBLIC_PARTNER_IOS_URL       …
 *   NEXT_PUBLIC_PARTNER_ANDROID_URL   …
 *
 * A value is only accepted if it is an `https` URL on the official store host
 * (`apps.apple.com` / `play.google.com`), so a typo or a third-party redirect
 * can never become a live download link.
 *
 * ── Where the facts come from ─────────────────────────────────────────────
 * Capabilities, permissions and sign-in flows were read out of the two Flutter
 * codebases in this repository, not from marketing copy:
 *
 *   Patient app — `bloomhealth/`
 *     androidId  com.bloomhealth.app   (android/app/build.gradle.kts)
 *     features   lib/features/patient/*, lab, payments, support, video_call
 *     runtime    go_router, firebase_auth/messaging, agora_rtc_engine, fl_chart
 *   Partner app — `bloom-partner/`
 *     androidId  com.bloomhealth.bloom_partner
 *     features   doctor, pharmacy, lab, redesign/{appointments,home,wallet,profile}
 *
 * Neither project is published today: `publish_to: "none"` in both pubspecs and
 * the CI pipelines (bloomhealth/codemagic.yaml) email build artefacts to the
 * team instead of uploading them to a store. So every platform below ships as
 * `coming-soon`, and the copy says so plainly.
 */

/* ════════════════════════════════════════════════════════════════ Types */

export type AppId = "patient" | "partner";
export type AppPlatform = "ios" | "android";

/**
 * Phase 7 brief §32. `unavailable` means "this platform exists but we are not
 * offering it" — kept in the union so a future config change cannot invent a
 * fourth meaning.
 */
export type PlatformAvailability = "available" | "coming-soon" | "unavailable";

export interface PlatformListing {
  platform: AppPlatform;
  /** Official store name, spelled the way the platform spells it. */
  storeName: string;
  /** Declared intent. A URL is still required for a button to render. */
  availability: PlatformAvailability;
  /** Verified store listing URL, or `null` when none exists yet. */
  url: string | null;
}

export interface AppFeature {
  title: string;
  description: string;
}

export interface AppPermission {
  /** Permission as the visitor sees it in their phone settings. */
  name: string;
  /** Why the app asks — taken from the platform manifest usage strings. */
  reason: string;
  platforms: AppPlatform[];
}

export interface AppFAQ {
  question: string;
  answer: string;
}

export interface AppProduct {
  id: AppId;
  /** Product name as it will appear in the stores. */
  name: string;
  /** One-line answer to "which app is mine?". */
  tagline: string;
  /** Who the app is for, in the visitor's terms. */
  audience: string;
  description: string;
  /** Verified capabilities — 3 to 6, per brief §10. */
  features: AppFeature[];
  /** Verified extras, listed plainly rather than sold. */
  alsoInApp: string[];
  howItWorks: { step: string; description: string }[];
  permissions: AppPermission[];
  faqs: AppFAQ[];
  platforms: Record<AppPlatform, PlatformListing>;
  /** Where a human helps when the store route fails (brief §45). */
  helpHref: string;
  helpLabel: string;
  seo: { title: string; description: string };
}

/* ════════════════════════════════════════════════════════ Store URL loading */

/** Hosts we are willing to send a visitor to for a download. */
const TRUSTED_STORE_HOSTS: Record<AppPlatform, string[]> = {
  ios: ["apps.apple.com", "itunes.apple.com"],
  android: ["play.google.com"],
};

/**
 * Reads one store URL out of the environment. Returns `null` — never a guess —
 * when the variable is missing, malformed, not https, or not on the official
 * store host for that platform.
 */
function readStoreUrl(envKey: string, platform: AppPlatform): string | null {
  const raw = process.env[envKey]?.trim();
  if (!raw) return null;

  try {
    const url = new URL(raw);
    const trusted =
      url.protocol === "https:" && TRUSTED_STORE_HOSTS[platform].includes(url.hostname);
    if (!trusted) {
      console.warn(
        `[apps] ${envKey} is not an official ${platform} store URL and has been ignored: ${raw}`,
      );
      return null;
    }
    return url.toString();
  } catch {
    console.warn(`[apps] ${envKey} is not a valid URL and has been ignored: ${raw}`);
    return null;
  }
}

/**
 * Turns a declared listing into a renderable one.
 *
 * The invariant: **a button exists if and only if a verified listing URL
 * exists.** The declared `availability` field states intent, and the resolver
 * keeps it honest in both directions —
 *
 *   - declared `available`, no URL  → downgraded to `coming-soon` (with a warn):
 *     the case that would otherwise ship a link to nowhere.
 *   - declared `coming-soon`, URL set → upgraded to `available`: setting the
 *     variable is the deployment action that turns the store on, so nobody has
 *     to remember a second edit in the source.
 *   - declared `unavailable` → stays off, and the URL is dropped. This is the
 *     override for "we have a listing but are not offering it here".
 */
function resolveListing(
  platform: AppPlatform,
  storeName: string,
  availability: PlatformAvailability,
  envKey: string,
): PlatformListing {
  const url = readStoreUrl(envKey, platform);

  if (availability === "unavailable") {
    return { platform, storeName, availability: "unavailable", url: null };
  }
  if (availability === "available" && !url) {
    console.warn(
      `[apps] ${envKey} has no verified store listing yet — rendering "${storeName}" as coming soon.`,
    );
  }
  if (url) return { platform, storeName, availability: "available", url };
  return { platform, storeName, availability: "coming-soon", url: null };
}

/* ════════════════════════════════════════════════════════════════ The apps */

export const PATIENT_APP: AppProduct = {
  id: "patient",
  name: "Bloom Haven",
  tagline: "Care for your sexual, reproductive and mental wellbeing — in your pocket.",
  audience: "For anyone seeking private health support: appointments, consultations, prescriptions and results.",
  description:
    "The Bloom Haven app is where your care actually happens: book a professional, meet them on a video call, order from a pharmacy, track a lab test and keep your own health records — all in one place, on your phone.",
  features: [
    {
      title: "Book and reschedule appointments",
      description:
        "Choose a time that works, see the details of each visit, and move an appointment without a phone call.",
    },
    {
      title: "Video consultations",
      description:
        "Join from a waiting room, share what's going on beforehand, and read a summary afterwards.",
    },
    {
      title: "Pharmacy orders and prescriptions",
      description:
        "Find a pharmacy, send a prescription, pay in the app and follow the order until it arrives.",
    },
    {
      title: "Lab tests near you",
      description:
        "Browse a test catalogue, book at a nearby lab, track your sample and read results in the app.",
    },
    {
      title: "Your health, in one timeline",
      description:
        "Keep a medical history, a medication list and screening check-ups that you control.",
    },
    {
      title: "Sign in with your phone number",
      description:
        "Create an account with a one-time code — and a second verification step where it's offered.",
    },
  ],
  alsoInApp: [
    "Health tips and a personalised feed",
    "Rewards, achievements and challenges",
    "Peer support communities",
    "Payment history and receipts",
    "An in-app support centre",
    "Emergency help guidance",
  ],
  howItWorks: [
    {
      step: "Download and open Bloom Haven",
      description: "Install the app on iPhone or Android once your platform's listing is live.",
    },
    {
      step: "Create your account",
      description: "Confirm your phone number with a one-time code and add only what you want to share.",
    },
    {
      step: "Find the right support",
      description: "Search for a professional, a lab or a pharmacy, or start from a service you read about here.",
    },
    {
      step: "Keep the thread going",
      description: "Consultations, prescriptions, results and receipts stay together in your history.",
    },
  ],
  permissions: [
    {
      name: "Camera",
      reason: "Video consultations, and photographing a prescription or document.",
      platforms: ["ios", "android"],
    },
    {
      name: "Microphone",
      reason: "Voice and video consultations with a health professional.",
      platforms: ["ios", "android"],
    },
    {
      name: "Location",
      reason: "Finding nearby pharmacies, labs and health providers.",
      platforms: ["ios", "android"],
    },
    {
      name: "Photos",
      reason: "Uploading prescription images and medical documents, and saving a receipt.",
      platforms: ["ios"],
    },
  ],
  faqs: [
    {
      question: "Is the Bloom Haven app on the App Store and Google Play yet?",
      answer:
        "Not yet — the app is still being prepared for release. This page shows a real download button for a platform as soon as its store listing is published; until then it says so plainly instead of linking somewhere that does not exist.",
    },
    {
      question: "Do I need the app to use Bloom Haven?",
      answer:
        "No. Our services pages and health education are open on the web without an account. The app is where private care happens — appointments, consultations, pharmacy orders and your own health records.",
    },
    {
      question: "How do I sign in?",
      answer:
        "With your phone number and a one-time code. There is no password to forget, and you can use a name you are comfortable with.",
    },
    {
      question: "How much does it cost?",
      answer:
        "Downloading the app is free. Educational content and community support are free. Consultations with specialists have a transparent fee shown before you book.",
    },
    {
      question: "Is everything I share confidential?",
      answer:
        "Your conversations are only visible to you and the professional you are speaking with, and we do not sell your personal data to advertisers. Read the full details in our privacy policy.",
    },
  ],
  platforms: {
    ios: resolveListing("ios", "App Store", "coming-soon", "NEXT_PUBLIC_PATIENT_IOS_URL"),
    android: resolveListing("android", "Google Play", "coming-soon", "NEXT_PUBLIC_PATIENT_ANDROID_URL"),
  },
  helpHref: "/contact",
  helpLabel: "Contact Bloom Haven",
  seo: {
    title: "Get the Bloom Haven App | Patient App",
    description:
      "Download the Bloom Haven patient app for iPhone and Android: appointments, video consultations, pharmacy orders, lab results and your own health records.",
  },
};

export const PARTNER_APP: AppProduct = {
  id: "partner",
  name: "Bloom Partner",
  tagline: "The workspace for doctors, therapists, pharmacies and laboratories working with Bloom Haven.",
  audience: "For verified health professionals and facilities — not for patients.",
  description:
    "Bloom Partner is the professional side of Bloom Haven. It carries your availability, your appointments, your consultations and your earnings in one app, with the workspace your profession needs.",
  features: [
    {
      title: "Set the hours you can actually work",
      description: "Publish and change your availability, and let patients book the slots you open.",
    },
    {
      title: "Run consultations from one room",
      description:
        "Move from a queue into a consultation, review the patient's context, and write a prescription while you are there.",
    },
    {
      title: "Keep patient history to hand",
      description: "Read the clinical context and past consultations for each patient you treat.",
    },
    {
      title: "See what you have earned",
      description: "Track earnings, balances and payouts without leaving the app.",
    },
    {
      title: "A workspace per profession",
      description:
        "Doctors and therapists manage consultations; pharmacies handle orders, inventory and delivery; labs process sample requests and return results.",
    },
  ],
  alsoInApp: [
    "Appointment calendar and reschedule requests",
    "Notifications and notification settings",
    "Practice profile and verification steps",
    "Prescription writing",
    "Delivery and fulfilment tracking for pharmacies",
    "Sample, order and result workflows for labs",
  ],
  howItWorks: [
    {
      step: "Apply to partner with Bloom Haven",
      description: "Start on our partners page — we verify your credentials before you can consult.",
    },
    {
      step: "Get Bloom Partner and sign in",
      description: "The app is not on the public stores yet — the team onboarding you will say how to install it.",
    },
    {
      step: "Complete your professional profile",
      description: "Add your credentials, your services and the hours you can keep.",
    },
    {
      step: "Open your workspace",
      description: "Consultations, appointments and earnings appear on your dashboard.",
    },
  ],
  permissions: [
    {
      name: "Camera",
      reason: "Telehealth video consultations with patients.",
      platforms: ["ios", "android"],
    },
    {
      name: "Microphone",
      reason: "Audio and video consultations with patients.",
      platforms: ["ios", "android"],
    },
    {
      name: "Photos",
      reason: "Uploading medical documents and receipts for your practice.",
      platforms: ["ios"],
    },
  ],
  faqs: [
    {
      question: "Is Bloom Partner the same as the Bloom Haven app?",
      answer:
        "No. Bloom Haven is for patients. Bloom Partner is for verified doctors, therapists, pharmacies and laboratories, and it holds the tools a practice needs — availability, consultations, fulfilment and earnings.",
    },
    {
      question: "Can I install Bloom Partner as a patient?",
      answer:
        "No. It is built for approved professionals and facilities. If you are looking for care, you want the Bloom Haven patient app instead.",
    },
    {
      question: "Is Bloom Partner on the stores yet?",
      answer:
        "Not yet. Approved partners are onboarded directly by the Bloom Haven team, and this page shows a download button as soon as a store listing is published.",
    },
    {
      question: "I'm a clinician, pharmacy or lab — how do I join?",
      answer:
        "Start on our partners page. It explains the verification process and how to reach the team that onboards providers.",
    },
  ],
  platforms: {
    ios: resolveListing("ios", "App Store", "coming-soon", "NEXT_PUBLIC_PARTNER_IOS_URL"),
    android: resolveListing("android", "Google Play", "coming-soon", "NEXT_PUBLIC_PARTNER_ANDROID_URL"),
  },
  helpHref: "/partners",
  helpLabel: "Talk to the partnerships team",
  seo: {
    title: "Get the Bloom Partner App | Clinicians, Pharmacies & Labs",
    description:
      "Bloom Partner is the professional app for doctors, therapists, pharmacies and laboratories working with Bloom Haven: availability, consultations and earnings.",
  },
};

export const APPS: AppProduct[] = [PATIENT_APP, PARTNER_APP];

/** Canonical landing point for app acquisition. */
export const APP_PAGE_PATH = "/get-the-app";

/**
 * In-page anchor per app. CTAs across the site point straight at the section
 * for the app they mean (`/get-the-app#patient-app`), which keeps the page a
 * pure static document — no query parameter to parse, no client-only state.
 */
export const APP_ANCHORS: Record<AppId, string> = {
  patient: "patient-app",
  partner: "partner-app",
};

/* ════════════════════════════════════════════════════════════════ Helpers */

export function getAppById(id: AppId): AppProduct {
  const app = APPS.find((a) => a.id === id);
  if (!app) throw new Error(`Unknown app id: ${id}`);
  return app;
}

/**
 * The one way any component is allowed to ask "where does this button go?".
 * A `null` url is the signal to render an availability state instead of a link.
 */
export function getAppDownloadUrl(
  app: AppId,
  platform: AppPlatform,
): { availability: PlatformAvailability; url: string | null; storeName: string } {
  const { storeName, availability, url } = getAppById(app).platforms[platform];
  return { storeName, availability, url };
}

/** Platforms that are genuinely downloadable right now. */
export function getAvailablePlatforms(app: AppId): AppPlatform[] {
  return (Object.keys(getAppById(app).platforms) as AppPlatform[]).filter(
    (p) => getAppById(app).platforms[p].availability === "available" && !!getAppById(app).platforms[p].url,
  );
}

/**
 * Where a QR code should point.
 *
 * A QR must encode a URL we can verify exists (brief §17). Until a store
 * listing is published, that is this site's own app page — a real address we
 * control, which then shows the honest availability state and the contact
 * fallback. Once a listing exists, the QR switches to the store.
 */
export function getQrDestination(app: AppId, platform: AppPlatform, origin: string): string {
  const listing = getAppById(app).platforms[platform];
  if (listing.availability === "available" && listing.url) return listing.url;
  return getAppPageUrl(app, origin);
}

/** Deep link to the app's own section on the acquisition page. */
export function getAppPageUrl(app: AppId, origin: string): string {
  return `${origin.replace(/\/$/, "")}${APP_PAGE_PATH}#${APP_ANCHORS[app]}`;
}

/** In-app navigation target used by every "Get the app" CTA on the site. */
export function getAppPagePath(app: AppId): string {
  return `${APP_PAGE_PATH}#${APP_ANCHORS[app]}`;
}

/** `true` when at least one platform of the app can be downloaded today. */
export function isAppDownloadable(app: AppId): boolean {
  return getAvailablePlatforms(app).length > 0;
}

/**
 * Every published app FAQ, flattened, tagged with the app it belongs to.
 *
 * Both the visible `<AppFAQ>` list and the page's `FAQPage` JSON-LD are built
 * from this one call, so structured data can never claim an answer the page
 * does not show.
 */
export function getAppFaqItems(): { app: AppId; question: string; answer: string }[] {
  return APPS.flatMap((app) =>
    app.faqs.map((faq) => ({ app: app.id, question: faq.question, answer: faq.answer })),
  );
}
