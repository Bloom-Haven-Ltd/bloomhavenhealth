import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/Card";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { HiBookOpen, HiChevronRight, HiClock } from "react-icons/hi2";

/**
 * Resource presentation components — ready for the Phase 6 content library.
 *
 * They take plain data (no CMS coupling): give them an article object from
 * whatever source exists later and they render unchanged. Nothing here invents
 * authors, reading stats or "expert reviewed" status — every field is optional
 * and renders only when the data is actually supplied.
 */

export interface ResourceAuthor {
  name: string;
  role?: string;
  /** Optional portrait. Alt text is generated from the name. */
  photoSrc?: string;
}

export interface ArticleData {
  id: string;
  title: string;
  excerpt?: string;
  href: string;
  category: string;
  /** Badge tone for the category; defaults to neutral so nothing shouts. */
  categoryTone?: BadgeVariant;
  readingMinutes?: number;
  publishedAt?: string;
  author?: ResourceAuthor;
  image?: { src: string; alt: string };
}

/* --------------------------------------------------------------- fragments */

export function ReadingTime({ minutes, className }: { minutes: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-caption text-text-muted", className)}>
      <HiClock aria-hidden className="size-3.5" />
      {minutes} min read
    </span>
  );
}

export function CategoryBadge({
  category,
  tone = "neutral",
  className,
}: {
  category: string;
  tone?: BadgeVariant;
  className?: string;
}) {
  return (
    <Badge variant={tone} className={className}>
      {category}
    </Badge>
  );
}

export function AuthorInfo({ author, className }: { author: ResourceAuthor; className?: string }) {
  return (
    <span className={cn("flex items-center gap-2 text-caption text-text-muted", className)}>
      {author.photoSrc ? (
        <Image
          src={author.photoSrc}
          alt=""
          width={24}
          height={24}
          sizes="24px"
          className="size-6 rounded-full object-cover"
        />
      ) : null}
      <span>
        Written by <span className="font-semibold text-text-secondary">{author.name}</span>
        {author.role ? ` · ${author.role}` : ""}
      </span>
    </span>
  );
}

export function ArticleMeta({
  article,
  className,
}: {
  article: ArticleData;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-3 gap-y-1", className)}>
      <CategoryBadge category={article.category} tone={article.categoryTone} />
      {article.readingMinutes ? <ReadingTime minutes={article.readingMinutes} /> : null}
      {article.publishedAt ? (
        <time className="text-caption text-text-muted" dateTime={article.publishedAt}>
          {new Date(article.publishedAt).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </time>
      ) : null}
    </div>
  );
}

/* ---------------------------------------------------------------- card */

export interface ArticleCardProps {
  article: ArticleData;
  /** `list` = horizontal row (resource library), `tile` = stacked card (grids). */
  layout?: "tile" | "list";
  className?: string;
  /**
   * Optional analytics hook. Navigation stays on the `<a>` — this only observes
   * the click, so the card still works with JavaScript disabled.
   */
  onView?: () => void;
}

export function ArticleCard({ article, layout = "tile", className, onView }: ArticleCardProps) {
  const title = (
    <h3 className="font-display text-h4 font-bold leading-snug text-text-primary group-hover:text-text-brand">
      {article.title}
    </h3>
  );

  return (
    <Card asChild variant="interactive" unpadded className={cn("group h-full", className)}>
      <Link
        href={article.href}
        onClick={onView}
        className="focus-ring flex flex-col overflow-hidden rounded-xl"
      >
        {layout === "tile" ? (
          <>
            {article.image ? (
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-background-muted">
                <Image
                  src={article.image.src}
                  alt={article.image.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
            ) : null}
            <div className="flex flex-1 flex-col gap-2 p-card">
              <ArticleMeta article={article} />
              {title}
              {article.excerpt ? (
                <p className="text-body-sm text-text-secondary">{article.excerpt}</p>
              ) : null}
              {article.author ? <AuthorInfo author={article.author} className="mt-auto pt-2" /> : null}
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col gap-3 p-card sm:flex-row sm:items-start">
            <span
              aria-hidden
              className="hidden shrink-0 items-center justify-center size-11 rounded-lg bg-primary-soft text-text-brand sm:flex [&>svg]:size-5"
            >
              <HiBookOpen />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <ArticleMeta article={article} />
              {title}
              {article.excerpt ? (
                <p className="text-body-sm text-text-secondary">{article.excerpt}</p>
              ) : null}
            </div>
          </div>
        )}
      </Link>
    </Card>
  );
}

/* ---------------------------------------------------------- page patterns */

export function ResourceHero({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("section surface-muted", className)}>
      <div className="container-page space-y-stack">
        <div className="max-w-[var(--container-prose)] space-y-snug">
          <h1 className="font-display text-h1 font-bold text-text-primary">{title}</h1>
          <p className="text-body-lg text-text-secondary">{description}</p>
        </div>
        {children}
      </div>
    </section>
  );
}

export function RelatedArticles({
  title = "Keep reading",
  articles,
  className,
}: {
  title?: string;
  articles: ArticleData[];
  className?: string;
}) {
  if (!articles.length) return null;
  return (
    <section className={cn("section-tight", className)}>
      <div className="container-page space-y-stack">
        <div className="rule flex items-end justify-between pt-block">
          <h2 className="font-display text-h2 font-bold text-text-primary">{title}</h2>
        </div>
        <ul className="grid gap-stack sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <li key={article.id}>
              <ArticleCard article={article} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** "Browse all" style exit link used at the end of resource grids. */
export function ResourceIndexCTA({
  href,
  label,
  className,
}: {
  href: string;
  label: string;
  className?: string;
}) {
  return (
    <div className={cn("flex justify-center pt-block", className)}>
      <Button asChild variant="outline">
        <Link href={href}>
          {label}
          <HiChevronRight aria-hidden className="size-4" />
        </Link>
      </Button>
    </div>
  );
}
