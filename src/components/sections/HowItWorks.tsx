"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  HiArrowDownTray,
  HiUserPlus,
  HiMagnifyingGlass,
  HiChatBubbleLeftRight,
} from "react-icons/hi2";

/**
 * Section 05 — How Bloom Works.
 *
 * Four-step journey: download → sign up → find care → connect.
 * Desktop: horizontal row with connector arrow.
 * Mobile: vertical stack with downward arrow.
 */

const STEPS = [
  {
    number: "01",
    icon: HiArrowDownTray,
    title: "Download Bloom",
    description: "Get the app on iOS or Android.",
  },
  {
    number: "02",
    icon: HiUserPlus,
    title: "Create your account",
    description: "Sign up privately — no referral needed.",
  },
  {
    number: "03",
    icon: HiMagnifyingGlass,
    title: "Find the care you need",
    description: "Browse services or search for a specific health topic.",
  },
  {
    number: "04",
    icon: HiChatBubbleLeftRight,
    title: "Connect with support",
    description: "Chat, video-call or visit a professional near you.",
  },
];

export const HowItWorks = () => {
  return (
    <section className="bg-background py-section" aria-labelledby="how-it-works-heading">
      <div className="container-page">
        <div className="mx-auto max-w-prose text-center mb-block">
          <p className="eyebrow mb-2">Getting started</p>
          <h2
            id="how-it-works-heading"
            className="text-h2 text-balance font-display font-semibold tracking-tight text-ink-900"
          >
            How Bloom works.
          </h2>
        </div>

        <ol
          role="list"
          className="mx-auto grid max-w-4xl gap-8 sm:grid-cols-2 lg:grid-cols-4"
        >
          {STEPS.map((step, index) => (
            <motion.li
              key={step.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="relative flex flex-col items-center text-center"
            >
              {/* Step number */}
              <span className="text-caption font-mono font-semibold text-teal-700" aria-hidden="true">
                {step.number}
              </span>

              {/* Icon plate */}
              <span className="mt-3 grid size-14 place-items-center rounded-full bg-teal-50 text-teal-700">
                <step.icon className="size-7" aria-hidden="true" />
              </span>

              <h3 className="mt-4 font-semibold text-ink-900">{step.title}</h3>
              <p className="mt-1 text-body-sm text-text-secondary max-w-[180px]">
                {step.description}
              </p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
};
