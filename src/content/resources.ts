/**
 * Health education content — single source of truth for the resource platform.
 *
 * CONTENT GOVERNANCE (Phase 6):
 *  - These resources are GENERAL health education. They are NOT diagnosis,
 *    treatment, or individualised medical advice, and every article renders a
 *    centralized educational disclaimer + emergency boundary.
 *  - No fabricated authors, reviewers, credentials, citations, or statistics.
 *    The legacy page attributed this content to invented clinicians
 *    ("Dr. Sarah Bloom", etc.). That attribution has been removed. `author`
 *    and `reviewer` are intentionally OPTIONAL and left unset until real,
 *    approved people exist. See docs/RESOURCES.md → Content gaps.
 *  - `status` drives the publishing lifecycle. Only `published` resources are
 *    rendered publicly, listed in the sitemap, or returned by search.
 *  - Content is stored as STRUCTURED BLOCKS (never raw HTML/Markdown strings)
 *    so it renders as React text nodes — no dangerouslySetInnerHTML, no script
 *    injection.
 *  - PUBLICATION DECISION (September 2026): the three general-lifestyle
 *    articles below are published because they contain qualitative,
 *    widely-accepted wellbeing guidance only — no dosages, no statistics, no
 *    diagnostic or treatment claims — and every one renders the educational
 *    disclaimer. `exploring-contraception-options` names method effectiveness
 *    and is deliberately held at `status: "review"` until a clinician has
 *    reviewed it; it therefore renders nowhere publicly. Add no clinical claim
 *    to a resource until it has passed review and carries `reviewedAt`.
 */

export type ResourceStatus = "draft" | "review" | "published";

export type ResourceType = "Article" | "Guide" | "Myth vs Fact";

/** Resource categories align with the service taxonomy (see services/theme.ts). */
export type ResourceCategoryKey =
  | "mental-health"
  | "sexual-health"
  | "reproductive-health"
  | "wellbeing"
  | "getting-started";

export interface ResourceBlockHeading {
  type: "heading";
  text: string;
  level?: 2 | 3;
}
export interface ResourceBlockParagraph {
  type: "paragraph";
  text: string;
}
export interface ResourceBlockList {
  type: "list";
  ordered?: boolean;
  items: string[];
}
export interface ResourceBlockQuote {
  type: "quote";
  text: string;
}
export interface ResourceBlockCallout {
  type: "callout";
  title: string;
  body: string;
  tone?: "info" | "urgent";
}
export type ResourceBlock =
  | ResourceBlockHeading
  | ResourceBlockParagraph
  | ResourceBlockList
  | ResourceBlockQuote
  | ResourceBlockCallout;

export interface Person {
  name: string;
  role?: string;
}

export interface SourceReference {
  label: string;
  href: string;
}

export interface HealthResource {
  slug: string;
  title: string;
  excerpt: string;
  type: ResourceType;
  category: ResourceCategoryKey;
  tags: string[];
  content: ResourceBlock[];
  image?: string;
  imageAlt?: string;
  /** Optional — only set when a real, approved person exists. */
  author?: Person;
  reviewer?: Person;
  publishedAt?: string; // ISO date
  updatedAt?: string; // ISO date
  reviewedAt?: string; // ISO date
  /** Only set when the cited source genuinely informed the content. */
  sources?: SourceReference[];
  status: ResourceStatus;
  featured?: boolean;
  /** Service slugs from the Phase 4 content model. */
  relatedServices?: string[];
  /** Other resource slugs, curated intentionally (not arbitrary). */
  relatedResources?: string[];
  seo: { title: string; description: string };
}

export interface ResourceCategory {
  key: ResourceCategoryKey;
  label: string;
  description: string;
  relatedService?: string;
}

export const RESOURCE_CATEGORIES: ResourceCategory[] = [
  {
    key: "mental-health",
    label: "Mental Health",
    description:
      "Educational resources on emotional wellbeing, awareness, and knowing when to reach for support.",
    relatedService: "mental-health",
  },
  {
    key: "sexual-health",
    label: "Sexual Health",
    description:
      "Clear, honest information about sexual health, communication, protection, and testing.",
    relatedService: "sexual-health",
  },
  {
    key: "reproductive-health",
    label: "Reproductive Health",
    description:
      "Understanding contraception, cycles, and reproductive choices — without jargon.",
    relatedService: "sexual-health",
  },
  {
    key: "wellbeing",
    label: "Wellbeing",
    description:
      "Everyday habits and perspectives that support your overall health and self-care.",
    relatedService: "mental-health",
  },
  {
    key: "getting-started",
    label: "Getting Started",
    description:
      "How to make the most of digital care — consultations, prescriptions, and lab visits.",
    relatedService: "telehealth",
  },
];

const IMG = {
  anxiety: "/assets/images/pexels-mizunokozuki-12912147.jpg",
  partners: "/assets/images/pexels-ab-pixels-ng-33931274.jpg",
  contraception: "/assets/images/pexels-mizunokozuki-12912159.jpg",
} as const;

/**
 * Published articles are migrated from the legacy Resource Hub with fabricated
 * author attribution and "medically verified" claims removed. The educational
 * substance is retained; hard statistics have been softened to qualitative,
 * widely-accepted guidance pending clinical review.
 */
export const RESOURCES: HealthResource[] = [
  {
    slug: "understanding-anxiety-in-your-20s",
    title: "Understanding Anxiety in Your 20s",
    excerpt:
      "A calm, practical look at why anxiety is common in your twenties and gentle ways to relate to it differently.",
    type: "Article",
    category: "mental-health",
    tags: ["anxiety", "wellbeing", "transitions"],
    image: IMG.anxiety,
    imageAlt: "A young adult looking calm while sitting outdoors",
    publishedAt: "2024-06-01",
    status: "published",
    featured: true,
    relatedServices: ["mental-health"],
    relatedResources: ["self-love-as-a-daily-practice"],
    seo: {
      title: "Understanding Anxiety in Your 20s | Bloom Haven Health",
      description:
        "Educational guidance on why anxiety is common in your twenties and practical, non-clinical ways to relate to it.",
    },
    content: [
      {
        type: "paragraph",
        text: "Your twenties are often described as the 'best years of your life', but for many people they come with a quiet, persistent hum of anxiety — career pressure, relationship uncertainty, and the weight of constant comparison.",
      },
      {
        type: "paragraph",
        text: "You are moving from structured environments like school into the unstructured world of adulthood. That many choices at once can feel paralysing, and it is common to fear making the 'wrong' move.",
      },
      { type: "heading", text: "Five gentle ways to relate to anxiety", level: 2 },
      {
        type: "list",
        ordered: true,
        items: [
          "Notice the 'shoulds'. When you tell yourself you 'should' be somewhere in life, try reframing it as an intention rather than a verdict.",
          "Return to your body. When the mind spirals, slow, deliberate breathing can help you feel steadier.",
          "Curate your feed. If social media makes you feel behind, it can help to be more intentional about what you follow.",
          "Name the feeling. Saying 'I'm feeling anxious about my job search' can reduce the power of a vague dread.",
          "Focus on small, controllable wins — a walk, a meal, one focused hour.",
        ],
      },
      {
        type: "callout",
        tone: "info",
        title: "This is education, not a diagnosis",
        body: "Feeling anxious is human. If anxiety is persistent or overwhelming, speaking with a qualified professional is a sign of strength, not failure.",
      },
    ],
  },
  {
    slug: "talking-about-health-with-partners",
    title: "The Conversation: Discussing Health with Partners",
    excerpt:
      "How to talk about sexual health with a partner — testing, protection, and boundaries — with clarity and respect.",
    type: "Guide",
    category: "sexual-health",
    tags: ["communication", "boundaries", "testing"],
    image: IMG.partners,
    imageAlt: "Two people talking together in a relaxed, supportive setting",
    publishedAt: "2024-07-15",
    status: "published",
    relatedServices: ["sexual-health", "laboratory"],
    relatedResources: ["exploring-contraception-options"],
    seo: {
      title: "Discussing Sexual Health with a Partner | Bloom Haven Health",
      description:
        "A respectful guide to conversations about testing, protection, and boundaries with a partner.",
    },
    content: [
      {
        type: "paragraph",
        text: "Talking about sexual health isn't always easy, but it is one of the clearest acts of respect you can share with a partner — whether it is about testing, protection, or boundaries.",
      },
      { type: "heading", text: "Breaking the ice", level: 2 },
      {
        type: "paragraph",
        text: "The best time to have the conversation is before things become physical. It takes pressure off and helps both people feel informed and comfortable.",
      },
      { type: "heading", text: "Points worth covering", level: 2 },
      {
        type: "list",
        ordered: false,
        items: [
          "Testing: what your recent results were, and when you were last checked.",
          "Protection: what you prefer, and what feels right for both of you.",
          "Boundaries: what you are and aren't comfortable with, clearly and kindly.",
        ],
      },
      {
        type: "quote",
        text: "If it feels awkward, that's okay — naming the awkwardness is often the best icebreaker.",
      },
      {
        type: "callout",
        tone: "urgent",
        title: "If something feels urgent",
        body: "This guide is educational. For symptoms, exposure concerns, or anything urgent, contact a healthcare professional or local emergency service.",
      },
    ],
  },
  {
    slug: "exploring-contraception-options",
    title: "Beyond the Pill: Exploring Contraception Options",
    excerpt:
      "A non-judgmental overview of the main contraception methods and how to think about what might suit you.",
    type: "Guide",
    category: "reproductive-health",
    tags: ["contraception", "family planning", "choices"],
    image: IMG.contraception,
    imageAlt: "A person reviewing health information thoughtfully on a phone",
    publishedAt: "2024-08-02",
    status: "review",
    relatedServices: ["sexual-health", "pharmacy-support", "telehealth"],
    relatedResources: ["talking-about-health-with-partners"],
    seo: {
      title: "Contraception Options Explained | Bloom Haven Health",
      description:
        "Educational overview of common contraception methods and how to think about what may suit your life.",
    },
    content: [
      {
        type: "paragraph",
        text: "The pill is well known, but it is far from the only option. Contraception ranges from daily methods to longer-term choices, and what suits one person may not suit another.",
      },
      { type: "heading", text: "The landscape of choice", level: 2 },
      {
        type: "list",
        ordered: false,
        items: [
          "Long-acting reversible methods, such as IUDs and implants, are highly effective and last for years.",
          "The ring and patch need weekly or monthly attention — a middle ground between daily and long-term.",
          "Barrier methods also help protect against STIs, which other methods do not.",
          "Cycle-awareness methods rely on tracking and can suit some people with regular cycles.",
        ],
      },
      { type: "heading", text: "How to think about choosing", level: 2 },
      {
        type: "paragraph",
        text: "Consider your lifestyle and preferences: do you remember a daily routine? Are you comfortable with a minor procedure? Do you want a hormone-free option? There is no single 'correct' answer.",
      },
      {
        type: "callout",
        tone: "info",
        title: "Informed choice, with support",
        body: "A qualified clinician can help you weigh options based on your own health. Bloom's educational content is not a substitute for that conversation.",
      },
    ],
  },
  {
    slug: "self-love-as-a-daily-practice",
    title: "Self-Love as a Daily Practice",
    excerpt:
      "Self-love as a practical, everyday form of self-respect — boundaries, maintenance, and small rituals.",
    type: "Article",
    category: "wellbeing",
    tags: ["self-care", "boundaries", "habits"],
    image: IMG.anxiety,
    imageAlt: "A person enjoying a quiet, restorative moment outdoors",
    publishedAt: "2024-09-10",
    status: "published",
    relatedServices: ["mental-health"],
    relatedResources: ["understanding-anxiety-in-your-20s"],
    seo: {
      title: "Self-Love as a Daily Practice | Bloom Haven Health",
      description:
        "Practical, non-judgmental ideas for making self-care an everyday form of self-respect.",
    },
    content: [
      {
        type: "paragraph",
        text: "Self-love is often marketed as indulgence, but at its core it is closer to self-respect: treating yourself with the same kindness you would offer a good friend.",
      },
      { type: "heading", text: "A few everyday pillars", level: 2 },
      {
        type: "list",
        ordered: false,
        items: [
          "Forgiveness — letting go of yesterday so you can breathe today.",
          "Boundaries — saying no to some things so you can say yes to your own needs.",
          "Maintenance — sleep, hydration, and movement are basic needs, not rewards.",
        ],
      },
      { type: "heading", text: "A small daily ritual", level: 2 },
      {
        type: "paragraph",
        text: "Try starting your day naming one thing you appreciate about yourself — not what you produced, just who you are being.",
      },
      {
        type: "callout",
        tone: "info",
        title: "You are allowed to take up space",
        body: "Caring for yourself is not selfish. It is often the foundation that makes caring for everything else possible.",
      },
    ],
  },
];

/* ────────────────────────────────────────────────────── Myth vs Fact */

export interface MythFact {
  topic: ResourceCategoryKey;
  myth: string;
  fact: string;
  /** Whether the evidence is clear, or nuanced/uncertain. */
  certainty: "established" | "varies";
}

export const MYTHS_FACTS: MythFact[] = [
  {
    topic: "reproductive-health",
    myth: "You can't get pregnant on your period.",
    fact:
      "It is less likely, but possible depending on your cycle length and ovulation timing.",
    certainty: "varies",
  },
  {
    topic: "reproductive-health",
    myth: "You can't get pregnant the first time.",
    fact:
      "Pregnancy can occur any time unprotected intercourse happens around ovulation — the first time is not different.",
    certainty: "established",
  },
  {
    topic: "mental-health",
    myth: "Therapy is only for crises.",
    fact:
      "Mental-health support can be preventative. Seeking support is a sign of strength, not a failure.",
    certainty: "established",
  },
  {
    topic: "reproductive-health",
    myth: "Birth control always causes weight gain.",
    fact:
      "For most people weight changes are minimal, and effects vary by method and individual.",
    certainty: "varies",
  },
  {
    topic: "sexual-health",
    myth: "STIs always show visible symptoms.",
    fact:
      "Many STIs cause no symptoms. Testing is the only reliable way to know your status.",
    certainty: "established",
  },
];

/* ─────────────────────────────────────────────────── Governance copy */

/**
 * The single approved educational disclaimer (Phase 6 brief §20). Every article
 * renders this exact wording — no per-article variants that could conflict.
 * Legal/clinical review may reword it; change it here and nowhere else.
 */
export const EDUCATIONAL_DISCLAIMER =
  "The information provided by Bloom Haven Health is for educational purposes and is not a substitute for professional medical advice, diagnosis, or treatment.";

/** Emergency boundary (§21). Deliberately generic — no unreviewed advice. */
export const EMERGENCY_BOUNDARY =
  "Bloom is not an emergency medical service. If you are experiencing a medical emergency, contact your local emergency service or seek immediate in-person medical care.";

/* ─────────────────────────────────────────────────────── Helpers */

export function isPublished(resource: HealthResource): boolean {
  return resource.status === "published";
}

/** Resources shown publicly. Unpublished content renders nowhere — not in the
 *  hub, search, related blocks, or the sitemap. See docs/RESOURCES.md. */
export function getPublishedResources(): HealthResource[] {
  return RESOURCES.filter(isPublished);
}

/** Everything, regardless of status — used for authoring/debug only. */
export function getAllResources(): HealthResource[] {
  return RESOURCES;
}

export function getResourceSlugs(): string[] {
  return getPublishedResources().map((r) => r.slug);
}

export function getResourceBySlug(slug: string): HealthResource | undefined {
  return getPublishedResources().find((r) => r.slug === slug);
}

/** Editorial selection (Phase 6 brief §27) — never "the newest one". */
export function getFeaturedResource(): HealthResource | undefined {
  const published = getPublishedResources();
  return published.find((r) => r.featured) ?? published[0];
}

/** Newest first, using real publication dates only. */
export function getLatestResources(limit?: number): HealthResource[] {
  const sorted = [...getPublishedResources()].sort((a, b) =>
    (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""),
  );
  return typeof limit === "number" ? sorted.slice(0, limit) : sorted;
}

export function getResourcesByCategory(key: ResourceCategoryKey): HealthResource[] {
  return getPublishedResources().filter((r) => r.category === key);
}

export function getCategory(key: ResourceCategoryKey): ResourceCategory | undefined {
  return RESOURCE_CATEGORIES.find((c) => c.key === key);
}

/** Published count per category — categories with no content stay quiet. */
export function getCategoryCounts(): Record<ResourceCategoryKey, number> {
  return RESOURCE_CATEGORIES.reduce(
    (acc, category) => {
      acc[category.key] = getResourcesByCategory(category.key).length;
      return acc;
    },
    {} as Record<ResourceCategoryKey, number>,
  );
}

/**
 * Curated relationships only (§28): the explicit `relatedResources` list first,
 * then same-category siblings, filtered to published content and capped.
 */
export function getRelatedResources(resource: HealthResource, limit = 3): HealthResource[] {
  const published = getPublishedResources();
  const curated = (resource.relatedResources ?? [])
    .map((slug) => published.find((r) => r.slug === slug))
    .filter((r): r is HealthResource => Boolean(r));

  const seen = new Set<string>([resource.slug, ...curated.map((r) => r.slug)]);
  const siblings = published.filter((r) => r.category === resource.category && !seen.has(r.slug));

  return [...curated, ...siblings].slice(0, limit);
}

/** Lightweight in-memory search over published content (no third-party API,
 *  so no query ever leaves the page — see Phase 6 brief §33). */
export function searchResources(query: string): HealthResource[] {
  const q = query.trim().toLowerCase();
  if (!q) return getPublishedResources();
  const haystack = (r: HealthResource) =>
    [
      r.title,
      r.excerpt,
      r.category,
      ...r.tags,
      ...r.content.map((b) => {
        if (b.type === "list") return b.items.join(" ");
        if (b.type === "callout") return `${b.title} ${b.body}`;
        return b.text;
      }),
    ]
      .join(" ")
      .toLowerCase();
  return getPublishedResources().filter((r) =>
    q.split(/\s+/).every((term) => haystack(r).includes(term)),
  );
}

export function estimateReadingTime(resource: HealthResource): number {
  const words = resource.content.reduce((count, block) => {
    if (block.type === "paragraph" || block.type === "quote" || block.type === "heading") {
      return count + block.text.split(/\s+/).length;
    }
    if (block.type === "list") {
      return count + block.items.join(" ").split(/\s+/).length;
    }
    if (block.type === "callout") {
      return count + (block.title + " " + block.body).split(/\s+/).length;
    }
    return count;
  }, 0);
  return Math.max(1, Math.round(words / 200));
}
