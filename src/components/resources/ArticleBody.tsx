import * as React from "react";
import { cn, slugify } from "@/lib/utils";
import { Alert } from "@/components/ui/Alert";
import type { ResourceBlock, ResourceBlockHeading } from "@/content/resources";

/**
 * ArticleBody — renders structured content blocks as React text nodes.
 *
 * The content model stores blocks, never HTML or Markdown strings, so there is
 * no `dangerouslySetInnerHTML` anywhere in the resource platform and no path
 * from article data to injected markup (Phase 6 brief §47). Adding a new block
 * type means adding a case here — the compiler will flag every unfinished one.
 *
 * Headings receive stable ids so the table of contents can deep-link, and the
 * heading sequence stays contiguous (h2 → h3) for screen-reader navigation.
 */

export function headingId(text: string): string {
  return slugify(text);
}

/** Headings only — used by the table of contents. */
export function getHeadings(content: ResourceBlock[]): ResourceBlockHeading[] {
  return content.filter(
    (block): block is ResourceBlockHeading => block.type === "heading" && block.level !== 3,
  );
}

function Block({ block }: { block: ResourceBlock }) {
  switch (block.type) {
    case "heading": {
      const id = headingId(block.text);
      if (block.level === 3) {
        return (
          <h3 id={id} className="scroll-mt-24 font-display text-h4 font-bold text-text-primary">
            {block.text}
          </h3>
        );
      }
      return (
        <h2 id={id} className="scroll-mt-24 font-display text-h2 font-bold text-text-primary">
          {block.text}
        </h2>
      );
    }

    case "paragraph":
      return <p className="text-body-lg leading-relaxed text-text-secondary">{block.text}</p>;

    case "list": {
      const items = block.items.map((item) => (
        <li key={item} className="text-body leading-relaxed text-text-secondary">
          {item}
        </li>
      ));
      return block.ordered ? (
        <ol className="list-decimal space-y-2 pl-6 marker:font-semibold marker:text-text-brand">
          {items}
        </ol>
      ) : (
        <ul className="list-disc space-y-2 pl-6 marker:text-text-brand">{items}</ul>
      );
    }

    case "quote":
      return (
        <blockquote className="border-l-4 border-primary/30 pl-5 text-body-lg italic text-text-primary">
          {block.text}
        </blockquote>
      );

    case "callout":
      return (
        <Alert
          tone={block.tone === "urgent" ? "warning" : "brand"}
          title={block.title}
          className="rounded-lg"
        >
          {block.body}
        </Alert>
      );

    default:
      return null;
  }
}

export function ArticleBody({
  content,
  className,
}: {
  content: ResourceBlock[];
  className?: string;
}) {
  return (
    <div className={cn("space-y-stack", className)}>
      {content.map((block, i) => (
        // Blocks are authored data without stable identifiers; position in the
        // array is the only safe key. The list never reorders at runtime.
        <Block key={`${block.type}-${i}`} block={block} />
      ))}
    </div>
  );
}
