/**
 * Single source of truth for all Bloom Haven Health public services.
 *
 * Every page, card, navigation link, FAQ and SEO tag reads from here.
 * Adding a new service = adding one entry to SERVICES + its detail fields.
 */

export interface ServiceFAQ {
  question: string;
  answer: string;
}

export interface HealthService {
  /** URL-stable slug (used for /services/[slug]). */
  slug: string;
  /** Display name. */
  name: string;
  /** Short tagline for cards. */
  shortDescription: string;
  /** Extended hero description. */
  heroDescription: string;
  /** Category key for theming (maps to service/theme.ts). */
  category: "sexual" | "reproductive" | "mental" | "telehealth" | "pharmacy" | "laboratory" | "education";

  /* ───── Who it's for */
  audience: string;
  audiencePoints: string[];

  /* ───── What's included */
  includes: string[];

  /* ───── How it works (ordered steps) */
  howItWorks: { step: string; description: string }[];

  /* ───── What to expect */
  expectations: string[];

  /* ───── Service-specific FAQ */
  faqs: ServiceFAQ[];

  /* ───── Related health education (Phase 6). Resource slugs only — the article
         title, excerpt and image are read from the resource model so a service
         page can never advertise an article that does not exist. */
  relatedResourceSlugs: string[];

  /* ───── Related service slugs */
  relatedSlugs: string[];

  /* ───── Primary CTA */
  cta: { label: string; href: string };

  /* ───── Image path (relative to /public) */
  image: string;
  imageAlt: string;

  /* ───── SEO */
  seo: { title: string; description: string };

  /* ───── Status */
  status: "available" | "coming-soon";
}

/* ════════════════════════════════════════════════════════════════ Service Data */

export const SERVICES: HealthService[] = [
  {
    slug: "sexual-health",
    name: "Sexual & Reproductive Health",
    shortDescription:
      "Confidential support for contraception, STI testing, safe practices and reproductive questions.",
    heroDescription:
      "Access evidence-based sexual and reproductive health support — privately, without judgment, and on your terms.",
    category: "sexual",
    audience:
      "This service may be relevant if you are looking for guidance or support around:",
    audiencePoints: [
      "Contraception options and how to access them",
      "STI testing and what results mean",
      "Safe practices and sexual wellbeing",
      "Reproductive health questions of any kind",
    ],
    includes: [
      "Private chat with health professionals",
      "Evidence-based educational content",
      "Access to contraception information",
      "STI testing guidance and referrals",
    ],
    howItWorks: [
      { step: "Open the Bloom app", description: "Access sexual health from the home screen." },
      { step: "Choose your topic", description: "Select from contraception, testing, general questions." },
      { step: "Connect with support", description: "Chat privately with a qualified professional." },
      { step: "Follow your care plan", description: "Get clear next steps and reminders." },
    ],
    expectations: [
      "Judgment-free, respectful communication",
      "Information you can trust, explained plainly",
      "Your questions are never shared without consent",
      "Support at your pace — no pressure",
    ],
    faqs: [
      { question: "Is everything I share confidential?", answer: "Yes. Your conversations are only visible to you and the professional you are speaking with. We do not share your health information with third parties." },
      { question: "Do I need a referral to access this?", answer: "No. You can access sexual health support directly through the Bloom app without a referral." },
      { question: "Can I get contraception through Bloom?", answer: "Bloom provides information and connects you to pharmacies and clinics. The app helps you find discreet access near you." },
    ],
    relatedResourceSlugs: ["talking-about-health-with-partners"],
    relatedSlugs: ["mental-health", "laboratory", "telehealth"],
    cta: { label: "See the Bloom app", href: "/get-the-app#patient-app" },
    image: "/assets/images/pexels-ab-pixels-ng-33931274.jpg",
    imageAlt: "A person feeling confident about their health decisions",
    seo: {
      title: "Sexual & Reproductive Health Support | Bloom Haven Health",
      description:
        "Confidential sexual health guidance, contraception information, and STI testing support for young adults.",
    },
    status: "available",
  },
  {
    slug: "mental-health",
    name: "Mental Wellness",
    shortDescription:
      "Therapy, self-care tools and expert guidance for anxiety, stress and emotional wellbeing.",
    heroDescription:
      "Access mental health support designed to help you care for your emotional wellbeing — privately, at your pace.",
    category: "mental",
    audience:
      "This service may be relevant if you are looking for support with:",
    audiencePoints: [
      "Everyday stress and anxiety",
      "Emotional wellbeing and self-care",
      "Access to a therapist or counsellor",
      "Building healthy coping strategies",
    ],
    includes: [
      "One-on-one therapy sessions (chat or video)",
      "Curated self-care and wellness exercises",
      "Guided mental health education",
      "Peer support community",
    ],
    howItWorks: [
      { step: "Open the Bloom app", description: "Navigate to Mental Wellness." },
      { step: "Choose your support type", description: "Therapy session, self-guided tools, or peer community." },
      { step: "Book or start a session", description: "Connect with a trained professional when you're ready." },
      { step: "Continue at your pace", description: "Ongoing support tailored to your needs." },
    ],
    expectations: [
      "Empathic, non-clinical language",
      "A safe space — no judgment, no stigma",
      "Actionable strategies, not just theory",
      "You control what you share",
    ],
    faqs: [
      { question: "Is Bloom a replacement for emergency mental health care?", answer: "No. Bloom is not equipped for psychiatric emergencies. If you are in crisis, contact your local emergency service or a crisis helpline." },
      { question: "Are therapists qualified?", answer: "Bloom connects you with trained mental-health professionals. Their credentials are verifiable through the platform." },
      { question: "Can I remain anonymous?", answer: "You can use Bloom without revealing your identity beyond what is needed for care. See our Privacy Promise for details." },
    ],
    relatedResourceSlugs: ["understanding-anxiety-in-your-20s", "self-love-as-a-daily-practice"],
    relatedSlugs: ["sexual-health", "telehealth"],
    cta: { label: "See the Bloom app", href: "/get-the-app#patient-app" },
    image: "/assets/images/pexels-mizunokozuki-12912147.jpg",
    imageAlt: "A young adult finding calm and clarity",
    seo: {
      title: "Mental Wellness Support | Bloom Haven Health",
      description:
        "Private access to therapy, self-care tools, and mental health guidance designed for young adults.",
    },
    status: "available",
  },
  {
    slug: "telehealth",
    name: "Telehealth Consultations",
    shortDescription:
      "See a licensed clinician from your phone — video, voice or chat.",
    heroDescription:
      "Connect with qualified doctors remotely for consultations, prescriptions and follow-up care without visiting a facility.",
    category: "telehealth",
    audience:
      "This service may be relevant if you need:",
    audiencePoints: [
      "A medical consultation without travel",
      "A prescription or referral",
      "Follow-up on an existing condition",
      "A second opinion from a licensed doctor",
    ],
    includes: [
      "Video, voice and chat consultations",
      "Digital prescriptions sent to your chosen pharmacy",
      "Referrals to in-person specialists when needed",
      "Secure medical records within the app",
    ],
    howItWorks: [
      { step: "Open the Bloom app", description: "Tap 'See a Doctor'." },
      { step: "Describe your need", description: "Choose a category or type your concern." },
      { step: "Connect with a clinician", description: "Video, voice or chat — your preference." },
      { step: "Get your care plan", description: "Prescription, referral or advice — stored in-app." },
    ],
    expectations: [
      "Professional, respectful medical consultation",
      "Clear diagnosis explanation in plain language",
      "Digital prescriptions sent to your chosen pharmacy",
      "Follow-up care coordinated in-app",
    ],
    faqs: [
      { question: "Is a telehealth consultation as good as in-person?", answer: "For many concerns, yes. Your clinician will recommend in-person care if a physical examination is needed." },
      { question: "Can I get a prescription?", answer: "Yes. Licensed clinicians can issue digital prescriptions through the app where appropriate." },
      { question: "Is my consultation recorded?", answer: "Your health data is stored securely. Consultation details are not shared without your consent." },
    ],
    /* No published resource covers virtual consultations yet. Left empty rather
       than linking to an article that does not exist — Phase 6 brief §3. */
    relatedResourceSlugs: [],
    relatedSlugs: ["pharmacy-support", "laboratory"],
    cta: { label: "See the Bloom app", href: "/get-the-app#patient-app" },
    image: "/assets/images/pexels-mizunokozuki-12912159.jpg",
    imageAlt: "A person consulting a doctor from their phone",
    seo: {
      title: "Telehealth Consultations | Bloom Haven Health",
      description:
        "See a licensed doctor remotely — video, voice or chat. Get prescriptions, referrals and follow-up care from your phone.",
    },
    status: "available",
  },
  {
    slug: "pharmacy-support",
    name: "Pharmacy Support",
    shortDescription:
      "Find trusted pharmacies, get prescriptions filled, and access medication discreetly.",
    heroDescription:
      "Access medication support with dignity — find pharmacies, manage prescriptions, and get health essentials delivered without stigma.",
    category: "pharmacy",
    audience:
      "This service may be relevant if you need:",
    audiencePoints: [
      "Contraception or emergency access",
      "Prescription refills or new prescriptions",
      "Over-the-counter health essentials",
      "A trusted, stigma-free pharmacy experience",
    ],
    includes: [
      "Pharmacy locator with availability",
      "Digital prescription delivery",
      "Discreet ordering and delivery options",
      "Medication reminders and guidance",
    ],
    howItWorks: [
      { step: "Open the Bloom app", description: "Navigate to Pharmacy." },
      { step: "Find or request", description: "Browse nearby pharmacies or upload a prescription." },
      { step: "Order discreetly", description: "Place your order with privacy-first handling." },
      { step: "Receive or collect", description: "Delivery to your door or pickup at your chosen pharmacy." },
    ],
    expectations: [
      "No judgment at point of access",
      "Clear medication instructions",
      "Privacy-first ordering",
      "Reliable availability information",
    ],
    faqs: [
      { question: "Can I order contraception discreetly?", answer: "Yes. Bloom's pharmacy feature supports private ordering with discreet delivery." },
      { question: "Do I need a prescription?", answer: "Some medications require a prescription. Bloom's telehealth service can provide one if clinically appropriate." },
    ],
    relatedResourceSlugs: [],
    relatedSlugs: ["telehealth", "sexual-health"],
    cta: { label: "See the Bloom app", href: "/get-the-app#patient-app" },
    image: "/assets/images/pexels-ab-pixels-ng-33931274.jpg",
    imageAlt: "Accessing medication with confidence and privacy",
    seo: {
      title: "Pharmacy Support & Medication Access | Bloom Haven Health",
      description:
        "Find trusted pharmacies, manage prescriptions, and access medication discreetly through the Bloom app.",
    },
    status: "available",
  },
  {
    slug: "laboratory",
    name: "Laboratory Services",
    shortDescription:
      "Book confidential health tests and receive your results securely in the app.",
    heroDescription:
      "Know your numbers. Book lab tests at accredited facilities and get secure, explained results — all through Bloom.",
    category: "laboratory",
    audience:
      "This service may be relevant if you need:",
    audiencePoints: [
      "Routine health screenings",
      "STI testing",
      "Fertility markers or hormone panels",
      "Follow-up lab work ordered by a clinician",
    ],
    includes: [
      "Lab booking at accredited facilities",
      "Secure in-app result delivery",
      "Clinician explanations of what results mean",
      "Historical trends for ongoing monitoring",
    ],
    howItWorks: [
      { step: "Choose your test", description: "Browse available tests or follow a clinician's referral." },
      { step: "Book at a nearby lab", description: "Pick a time and location that suits you." },
      { step: "Get tested", description: "Visit the lab — no awkward conversations needed." },
      { step: "Receive results in-app", description: "Secure, clear explanations from a health professional." },
    ],
    expectations: [
      "Discreet scheduling",
      "Fast turnaround on standard tests",
      "Clear guidance on what results mean",
      "Secure storage of your health data",
    ],
    faqs: [
      { question: "Are my results private?", answer: "Yes. Results are delivered only within your Bloom app. No third party accesses them without your consent." },
      { question: "Do I need a doctor's referral?", answer: "Some tests can be self-requested. Others may require a referral from a Bloom telehealth consultation." },
      { question: "How long do results take?", answer: "Standard blood tests typically return within 24-72 hours. Your clinician will explain the timeline." },
    ],
    relatedResourceSlugs: ["talking-about-health-with-partners"],
    relatedSlugs: ["sexual-health", "telehealth"],
    cta: { label: "See the Bloom app", href: "/get-the-app#patient-app" },
    image: "/assets/images/pexels-mizunokozuki-12912147.jpg",
    imageAlt: "A person receiving health test results with clarity",
    seo: {
      title: "Laboratory Services & Health Tests | Bloom Haven Health",
      description:
        "Book confidential lab tests, receive secure results in-app, and get professional explanations of what they mean.",
    },
    status: "available",
  },
];

/* ════════════════════════════════════════════════════════════ Helpers */

export function getServiceBySlug(slug: string): HealthService | undefined {
  return SERVICES.find((s) => s.slug === slug);
}

export function getServiceSlugs(): string[] {
  return SERVICES.map((s) => s.slug);
}
