/**
 * JSON-LD components. Server Components with no client JavaScript: they emit a
 * single `<script type="application/ld+json">` tag with safely serialised data.
 */
import type { HealthResource } from "@/content/resources";
import type { HealthService } from "@/content/services";
import {
  articleSchema,
  breadcrumbSchema,
  faqPageSchema,
  organizationSchema,
  serializeJsonLd,
  serviceSchema,
  webPageSchema,
  websiteSchema,
  type BreadcrumbItem,
} from "@/lib/seo/schema";

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}

export function OrganizationSchema() {
  return <JsonLd data={organizationSchema()} />;
}

export function WebsiteSchema() {
  return <JsonLd data={websiteSchema()} />;
}

export function WebPageSchema(props: {
  name: string;
  description: string;
  path: string;
}) {
  return <JsonLd data={webPageSchema(props)} />;
}

export function BreadcrumbSchema({ items }: { items: readonly BreadcrumbItem[] }) {
  return <JsonLd data={breadcrumbSchema(items)} />;
}

export function ServiceSchema({ service }: { service: HealthService }) {
  return (
    <JsonLd
      data={serviceSchema({
        name: service.name,
        description: service.seo.description,
        slug: service.slug,
        image: service.image,
      })}
    />
  );
}

export function ArticleSchema({
  resource,
  section,
}: {
  resource: HealthResource;
  section?: string;
}) {
  return (
    <JsonLd
      data={articleSchema({
        title: resource.title,
        description: resource.seo.description,
        slug: resource.slug,
        publishedAt: resource.publishedAt,
        updatedAt: resource.updatedAt,
        image: resource.image,
        tags: resource.tags,
        author: resource.author,
        section,
      })}
    />
  );
}

export function FaqSchema({
  items,
}: {
  items: readonly { question: string; answer: string }[];
}) {
  return <JsonLd data={faqPageSchema(items)} />;
}
