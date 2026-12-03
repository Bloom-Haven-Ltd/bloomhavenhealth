import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { HiCheck } from "react-icons/hi2";
import {
  CATEGORY_ICON,
  CATEGORY_LABEL,
  categoryTheme,
  type ServiceCategory,
} from "./theme";

/**
 * Service presentation components.
 *
 * One card, one hero, one feature row and one CTA band describe every care
 * category on the site. Category colour and glyph come from `./theme` so a
 * page cannot invent its own tint (and Tailwind never sees a dynamic class).
 */

export interface ServiceIconProps {
  category: ServiceCategory;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const ICON_PLATE: Record<"sm" | "md" | "lg", string> = {
  sm: "size-9 rounded-md [&>svg]:size-4.5",
  md: "size-12 rounded-lg [&>svg]:size-6",
  lg: "size-16 rounded-xl [&>svg]:size-8",
};

export function ServiceIcon({ category, size = "md", className }: ServiceIconProps) {
  const theme = categoryTheme(category);
  const Icon = CATEGORY_ICON[category];
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        ICON_PLATE[size],
        theme.plate,
        theme.glyph,
        className,
      )}
    >
      <Icon />
    </span>
  );
}

export interface ServiceCardProps {
  category: ServiceCategory;
  title: string;
  description: React.ReactNode;
  /** Internal route. When present the whole card becomes one link — do not add a second one inside. */
  href?: string;
  points?: string[];
  image?: { src: string; alt: string; sizes?: string };
  className?: string;
}

export function ServiceCard({
  category,
  title,
  description,
  href,
  points,
  image,
  className,
}: ServiceCardProps) {
  const theme = categoryTheme(category);

  const body = (
    <>
      {image ? (
        <div className="relative -m-card mb-stack aspect-[16/9] overflow-hidden rounded-t-xl">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes={image.sizes ?? "(max-width: 768px) 100vw, 33vw"}
            className="object-cover"
          />
        </div>
      ) : (
        <ServiceIcon category={category} />
      )}
      <div className="space-y-snug">
        <Badge className={theme.chip}>{CATEGORY_LABEL[category]}</Badge>
        <h3 className="font-display text-h3 font-bold text-text-primary">{title}</h3>
        <p className="text-body text-text-secondary">{description}</p>
        {points?.length ? <ServiceFeatureList items={points} /> : null}
      </div>
    </>
  );

  if (href) {
    return (
      <Card asChild variant="interactive" className={cn("h-full", className)}>
        <Link href={href} className={cn("focus-ring block", theme.border)}>
          {body}
        </Link>
      </Card>
    );
  }

  return <Card className={cn("h-full", className)}>{body}</Card>;
}

export function ServiceFeatureList({
  items,
  className,
}: {
  items: string[];
  className?: string;
}) {
  return (
    <ul className={cn("mt-snug space-y-2", className)}>
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2 text-body-sm text-text-secondary">
          <HiCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-text-brand" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * ServiceHero — the header block of a service landing page.
 * Text first, media second; stacks on mobile with no fixed height.
 */
export interface ServiceHeroProps {
  category: ServiceCategory;
  title: string;
  subtitle: string;
  description: React.ReactNode;
  /** Primary next step. Rendered as a real link. */
  action?: { href: string; label: string };
  secondaryAction?: { href: string; label: string };
  media?: React.ReactNode;
  className?: string;
}

export function ServiceHero({
  category,
  title,
  subtitle,
  description,
  action,
  secondaryAction,
  media,
  className,
}: ServiceHeroProps) {
  return (
    <section className={cn("section surface-muted", className)}>
      <div className="container-page grid items-center gap-section lg:grid-cols-2">
        <div className="space-y-stack">
          <Badge className={categoryTheme(category).chip}>{CATEGORY_LABEL[category]}</Badge>
          <h1 className="font-display text-h1 font-bold text-text-primary">{title}</h1>
          <p className="text-body-lg font-semibold text-text-brand">{subtitle}</p>
          <div className="text-body text-text-secondary">{description}</div>
          {action || secondaryAction ? (
            <div className="flex flex-wrap gap-3 pt-tight">
              {action ? (
                <Button asChild>
                  <Link href={action.href}>{action.label}</Link>
                </Button>
              ) : null}
              {secondaryAction ? (
                <Button asChild variant="outline">
                  <Link href={secondaryAction.href}>{secondaryAction.label}</Link>
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>
        {media ? <div className="min-w-0">{media}</div> : null}
      </div>
    </section>
  );
}

/** ServiceCTA — the closing band of a service page. */
export function ServiceCTA({
  title,
  description,
  action,
  secondaryAction,
  className,
}: {
  title: string;
  description: React.ReactNode;
  action: { href: string; label: string };
  secondaryAction?: { href: string; label: string };
  className?: string;
}) {
  return (
    <section className={cn("section", className)}>
      <div className="container-page">
        <div className="rule flex flex-col items-start gap-stack py-block md:flex-row md:items-center md:justify-between">
          <div className="max-w-[var(--container-prose)] space-y-1">
            <h2 className="font-display text-h2 font-bold text-text-primary">{title}</h2>
            <p className="text-body text-text-secondary">{description}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href={action.href}>{action.label}</Link>
            </Button>
            {secondaryAction ? (
              <Button asChild variant="outline">
                <Link href={secondaryAction.href}>{secondaryAction.label}</Link>
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
