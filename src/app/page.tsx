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
import { OrganizationSchema, WebsiteSchema } from "@/components/seo/JsonLd";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { DEFAULT_DESCRIPTION, DEFAULT_KEYWORDS, DEFAULT_TITLE } from "@/lib/seo/config";

/* ──────────────────────────────────────────────────────────── SEO */

export const metadata: Metadata = buildPageMetadata({
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  path: "/",
  keywords: DEFAULT_KEYWORDS,
});

/* ─────────────────────────────────────────────────────── Page */

export default function Home() {
  return (
    <>
      {/* Structured data (JSON-LD) */}
      <OrganizationSchema />
      <WebsiteSchema />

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
