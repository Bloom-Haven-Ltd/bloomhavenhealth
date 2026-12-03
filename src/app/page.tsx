import type { Metadata } from "next";
import { Hero } from "@/components/sections/Hero";
import { TrustStrip } from "@/components/sections/TrustStrip";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { WhyBloom } from "@/components/sections/WhyBloom";
import { CareNetwork } from "@/components/sections/CareNetwork";
import { ResourcesPreview } from "@/components/sections/ResourcesPreview";
import { PrivacySection } from "@/components/sections/PrivacySection";
import { HomepageFAQ } from "@/components/sections/HomepageFAQ";
import { FinalCTA } from "@/components/sections/FinalCTA";
import { SITE_URL } from "@/lib/site";

/* ──────────────────────────────────────────────────────────── SEO */

export const metadata: Metadata = {
  title: "Bloom Haven Health — Private, Judgment-Free Healthcare for Young Adults",
  description:
    "Access trusted sexual health, mental wellness, pharmacy and telehealth support designed for young adults. Private, professional, human.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Bloom Haven Health",
    description:
      "Healthcare that understands you. Private, accessible, judgment-free support for young adults.",
    url: SITE_URL,
    siteName: "Bloom Haven Health",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Bloom Haven Health — Healthcare for Young Adults",
      },
    ],
    locale: "en",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bloom Haven Health",
    description:
      "Private, accessible, judgment-free healthcare support for young adults.",
  },
};

/* ───────────────────────────────────────────────── Structured data */

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Bloom Haven Health",
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  description:
    "Private, judgment-free digital healthcare platform for young adults.",
  sameAs: [
    "https://facebook.com/bloomhealth",
    "https://instagram.com/bloomhealth",
    "https://linkedin.com/company/bloomhealth",
  ],
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Bloom Haven Health",
  url: SITE_URL,
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/resources?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

/* ─────────────────────────────────────────────────────── Page */

export default function Home() {
  return (
    <>
      {/* Structured data (JSON-LD) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />

      {/* 02 — Hero */}
      <Hero />

      {/* 03 — Trust / Value Proposition */}
      <TrustStrip />

      {/* 04 — What Bloom Can Help With */}
      <ServicesSection />

      {/* 05 — How Bloom Works */}
      <HowItWorks />

      {/* 06 — Why Bloom */}
      <WhyBloom />

      {/* 07 — Care Network */}
      <CareNetwork />

      {/* 08 — Health Education */}
      <ResourcesPreview />

      {/* 09 — Privacy & Safety */}
      <PrivacySection />

      {/* 10 + 12 — App Download integrated in FinalCTA */}
      {/* 11 — FAQ */}
      <HomepageFAQ />

      {/* 12 — Final CTA (includes app download) */}
      <FinalCTA />
    </>
  );
}
