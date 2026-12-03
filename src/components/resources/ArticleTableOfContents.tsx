import * as React from "react";
import { cn } from "@/lib/utils";
import { getHeadings, headingId } from "./ArticleBody";
import type { ResourceBlock } from "@/content/resources";

/**
 * ArticleTableOfContents — generated from the article's own h2 headings.
 *
 * Plain anchor links: no scroll listeners, no client JavaScript, no active-
 * section tracking, so the article stays a Server Component and the TOC works
 * with keyboard, screen readers, and "open in new tab". Rendered only when an
 * article has three or more sections — a short article does not need one.
 */
const MIN_HEADINGS = 3;

export function ArticleTableOfContents({
  content,
  className,
}: {
  content: ResourceBlock[];
  className?: string;
}) {
  const headings = getHeadings(content);
  if (headings.length < MIN_HEADINGS) return null;

  return (
    <nav
      aria-labelledby="toc-heading"
      className={cn(
        "rounded-lg border border-border bg-background-muted p-card text-body-sm",
        className,
      )}
    >
      <h2
        id="toc-heading"
        className="font-semibold uppercase tracking-[0.08em] text-text-muted"
      >
        On this page
      </h2>
      <ol className="mt-snug space-y-2">
        {headings.map((heading) => (
          <li key={heading.text}>
            <a
              href={`#${headingId(heading.text)}`}
              className="font-semibold text-text-brand underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
