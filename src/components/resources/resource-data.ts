import type { ArticleData } from "./Article";
import type { HealthResource } from "@/content/resources";
import { estimateReadingTime, getCategory } from "@/content/resources";

/**
 * The only place the content model meets the presentation layer.
 *
 * `ArticleCard` takes plain, CMS-agnostic data. Every field below is mapped
 * from something that genuinely exists in the resource: no reading time is
 * invented (it is estimated from the article's own word count), no author or
 * reviewer appears unless the content model carries a real, approved person,
 * and no image is attached without its alt text.
 */
export function toArticleData(resource: HealthResource): ArticleData {
  const category = getCategory(resource.category);

  return {
    id: resource.slug,
    title: resource.title,
    excerpt: resource.excerpt,
    href: `/resources/${resource.slug}`,
    category: category?.label ?? resource.category,
    categoryTone: "brandSoft",
    readingMinutes: estimateReadingTime(resource),
    publishedAt: resource.publishedAt,
    image:
      resource.image && resource.imageAlt
        ? { src: resource.image, alt: resource.imageAlt }
        : undefined,
    author: resource.author ? { name: resource.author.name, role: resource.author.role } : undefined,
  };
}

/**
 * What the browser needs to filter the library.
 *
 * `keywords` is assembled on the server from the article's own metadata —
 * title, excerpt, topic label and tags. Article body text is intentionally NOT
 * duplicated into the client payload: with a library of this size the extra
 * bytes cost more than body-search would return.
 */
export interface SearchableResource {
  article: ArticleData;
  categoryKey: string;
  keywords: string;
}

export function toSearchableResource(resource: HealthResource): SearchableResource {
  const article = toArticleData(resource);
  const category = getCategory(resource.category);

  return {
    article,
    categoryKey: resource.category,
    keywords: [
      article.title,
      article.excerpt ?? "",
      category?.label ?? resource.category,
      ...resource.tags,
    ]
      .join(" ")
      .toLowerCase(),
  };
}
