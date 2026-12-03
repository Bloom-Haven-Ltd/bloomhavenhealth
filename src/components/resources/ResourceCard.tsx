"use client";

import * as React from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { HiChevronRight } from "react-icons/hi2";
import { cn } from "@/lib/utils";
import { ArticleCard, type ArticleData } from "./Article";
import { trackEvent } from "@/lib/analytics";

/**
 * ResourceCard — the tracked card used by every resource grid on the site.
 *
 * Only the click is observed; the card itself is still a real `<a>` produced by
 * `ArticleCard`, so it works before hydration and with JavaScript disabled.
 * Analytics carry the article slug, its category and the grid the card sat in —
 * never anything a reader typed.
 */
export interface ResourceCardProps {
  article: ArticleData;
  /** Which surface rendered the card, e.g. "hub_latest" or "article_related". */
  context: string;
  layout?: "tile" | "list";
  /**
   * Event name. Defaults to `resource_card_click`; a service page passes
   * `service_related_resource_click` and an article page passes
   * `resource_related_resource_click`, so article-to-article navigation is
   * measurable separately from a grid browse.
   */
  event?:
    | "resource_card_click"
    | "service_related_resource_click"
    | "resource_related_resource_click";
  className?: string;
}

export function ResourceCard({
  article,
  context,
  layout = "tile",
  event = "resource_card_click",
  className,
}: ResourceCardProps) {
  return (
    <ArticleCard
      article={article}
      layout={layout}
      className={className}
      onView={() =>
        trackEvent(event, {
          resource_slug: article.id,
          category: article.category,
          context,
          destination: article.href,
        })
      }
    />
  );
}

/**
 * TopicCard — a discovery entry that filters the library by topic.
 *
 * The href is a real link (`/resources?topic=…`), so keyboard users, middle
 * clicks and JavaScript-off visitors all work; the click handler only observes.
 * A topic with no published resources is not rendered at all by the caller —
 * we never link to an empty shelf.
 */
export interface TopicCardProps {
  topicKey: string;
  label: string;
  description: string;
  count: number;
  href: string;
  className?: string;
}

export function TopicCard({
  topicKey,
  label,
  description,
  count,
  href,
  className,
}: TopicCardProps) {
  return (
    <Card asChild variant="interactive" className={cn("h-full", className)}>
      <Link
        href={href}
        onClick={() =>
          trackEvent("resource_category_click", { category: topicKey, result_count: count })
        }
        className="focus-ring block space-y-1"
      >
        <span className="flex items-center gap-1.5 font-display text-h4 font-bold text-text-primary">
          {label}
          <HiChevronRight aria-hidden className="size-4 text-text-brand" />
        </span>
        <span className="block text-body-sm text-text-secondary">{description}</span>
        <span className="block pt-1 text-caption font-semibold uppercase tracking-[0.08em] text-text-muted">
          {count} {count === 1 ? "resource" : "resources"}
        </span>
      </Link>
    </Card>
  );
}
