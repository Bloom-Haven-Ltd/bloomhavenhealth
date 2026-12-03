"use client";

import * as React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { PhoneMockup } from "@/components/ui/PhoneMockup";
import { AppStoreButtons } from "@/components/app/AppStoreButtons";
import { Button } from "@/components/ui/Button";
import { HiArrowRight } from "react-icons/hi2";
import { trackEvent } from "@/lib/analytics";

/**
 * Section 02 — Hero.
 *
 * Message-first: one display headline, one supporting sentence, primary +
 * secondary CTA, then product artwork. The trust strip that used to live here
 * is now its own <TrustStrip /> section directly below.
 *
 * Design reads: premium consumer healthcare, warm and modern. Motion is
 * subtle entrance animation; respects prefers-reduced-motion via MotionConfig.
 */

export const Hero = () => {
  return (
    <section className="relative overflow-hidden bg-background pt-24 pb-0">
      <div className="mx-auto max-w-[var(--container-narrow)] px-6 text-center">
        {/* Eyebrow */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="eyebrow mb-4"
        >
          Healthcare that understands you
        </motion.p>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="font-display text-display font-bold leading-[1.05] tracking-[-0.02em]"
        >
          <span className="text-text-brand">Your safe space for sexual & mental</span>{" "}
          <span className="text-text-primary">wellbeing.</span>
        </motion.h1>

        {/* Supporting description */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mx-auto mt-snug max-w-[var(--container-prose)] text-body-lg text-text-secondary"
        >
          Bloom Haven supports your sexual, reproductive and mental wellbeing
          — privately, without judgement, and on your terms.
        </motion.p>

        {/* CTAs: primary = download, secondary = explore services.
            Two stacked rows at every breakpoint, centred. Sharing one row pushed
            the secondary outline button into the same visual line as the store
            pair, so the download action stopped reading as the primary one. */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-block flex flex-col items-center gap-4 sm:gap-5"
        >
          <div onClick={() => trackEvent("hero_primary_cta_click")}>
            <AppStoreButtons app="patient" placement="hero" showNotes={false} />
          </div>
          {/* Secondary row: the two "not yet" exits sit together — read about
              the services, or leave an email and wait for the apps. Neither is
              styled as the primary action; the store pair above stays the one
              loud thing in the hero. */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button asChild variant="outline" size="sm">
              <Link
                href="/services"
                onClick={() => trackEvent("hero_secondary_cta_click")}
              >
                Explore services
                <HiArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link
                href="/waitlist"
                onClick={() =>
                  trackEvent("waitlist_cta_click", { placement: "hero" })
                }
              >
                Join the waitlist
                <HiArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>

      {/* Product artwork.
          The main mockup is 500px tall (580 from `sm`) inside a box that is 400px
          (500 / 600), bottom-aligned, and pushed a further 48px down — so its top
          edge rides ~52px above the box on a phone and ~32px above it at `sm`.
          A flat `mt-10` was therefore not a gap at all: the phone painted over the
          bottom of the "Explore services" button by 12px at 320–390px. The margin
          is sized per breakpoint to clear the ride-up; `md` keeps the original 40px,
          where the 600px box already contains the phone. */}
      <div className="relative mx-auto mt-24 h-[400px] w-full max-w-[var(--container-page)] sm:mt-20 sm:h-[500px] md:mt-10 md:h-[600px]">
        <div
          aria-hidden
          className="absolute bottom-0 left-1/2 -z-10 h-[80%] w-full -translate-x-1/2 overflow-hidden rounded-t-full bg-secondary md:w-[120%]"
        />

        <div className="absolute inset-x-0 bottom-0 flex h-full items-end justify-center px-4">
          <div className="absolute bottom-10 left-[5%] z-10 hidden md:block xl:left-[15%]">
            <PhoneMockup variant="hero-left" rotate={-12} yOffset={20} delay={0.4} className="scale-90 opacity-90" />
          </div>

          <div className="relative z-30 translate-y-12">
            <PhoneMockup variant="hero-main" delay={0.2} />
          </div>

          <div className="absolute bottom-4 right-[5%] z-20 hidden md:block xl:right-[15%]">
            <PhoneMockup variant="hero-right" rotate={12} yOffset={10} delay={0.6} className="scale-90 opacity-90" />
          </div>
        </div>
      </div>
    </section>
  );
};
