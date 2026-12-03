/**
 * Section 08 — Health education preview.
 *
 * Phase 6: the teaser now renders three real, published resources from the
 * content model instead of generic topic cards linking back to /resources. If
 * fewer than three articles are published, only what exists is shown — and if
 * nothing is published, the section quietly falls back to topic exploration
 * rather than inventing articles to fill the grid.
 */
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ResourceCard } from "@/components/resources/ResourceCard";
import { toArticleData } from "@/components/resources/resource-data";
import { getLatestResources } from "@/content/resources";
import { HiArrowRight } from "react-icons/hi2";

export function ResourcesPreview() {
  const preview = getLatestResources(3);

  return (
    <section className="bg-background-muted py-section" aria-labelledby="resources-heading">
      <div className="container-page">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-block">
          <div>
            <p className="eyebrow mb-2">Health education</p>
            <h2
              id="resources-heading"
              className="text-h2 text-balance font-display font-semibold tracking-tight text-ink-900"
            >
              Understand your health. Make informed decisions.
            </h2>
          </div>
          <Button asChild variant="outline" className="shrink-0">
            <Link href="/resources">
              All resources
              <HiArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        {preview.length > 0 ? (
          <ul role="list" className="grid gap-card md:grid-cols-3">
            {preview.map((resource) => (
              <li key={resource.slug}>
                <ResourceCard article={toArticleData(resource)} context="homepage_preview" />
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-xl border border-ink-100 bg-surface p-card">
            <p className="text-body-sm text-text-secondary">
              New health education resources are published after content review. In the meantime,
              Bloom&apos;s services page explains the support available now.
            </p>
            <Button asChild variant="ghost" className="mt-4">
              <Link href="/services">
                Explore services
                <HiArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
