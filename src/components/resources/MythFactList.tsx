"use client";

import * as React from "react";
import { useEffect } from "react";
import { cn } from "@/lib/utils";
import { MythFactCard } from "./MythFactCard";
import type { MythFact } from "@/content/resources";
import { trackEvent } from "@/lib/analytics";

/**
 * MythFactList — renders myth/fact pairs and reports that the section was seen.
 *
 * One small client leaf so the page around it can stay a Server Component. The
 * event carries the topic keys and how many pairs were shown; nothing about the
 * reader is recorded, and no pair is treated as a personal health signal.
 */
export function MythFactList({
  items,
  context,
  className,
}: {
  items: MythFact[];
  context: string;
  className?: string;
}) {
  useEffect(() => {
    trackEvent("myth_fact_view", {
      context,
      item_count: items.length,
      topics: items.map((item) => item.topic).join(","),
    });
    // Reported once per mounted section, not on every prop change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={cn("grid gap-card", className)}>
      {items.map((item) => (
        <MythFactCard key={item.myth} item={item} />
      ))}
    </div>
  );
}
