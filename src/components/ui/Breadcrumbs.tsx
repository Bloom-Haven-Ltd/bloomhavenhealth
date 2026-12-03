/**
 * Accessible Breadcrumb navigation.
 *
 * Renders a <nav aria-label="Breadcrumb"> with an ordered list.
 * The last item is rendered as plain text (current page).
 */
import Link from "next/link";

interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-8">
      <ol className="flex flex-wrap items-center gap-2 text-body-sm text-text-secondary">
        {items.map((crumb, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={crumb.label} className="flex items-center gap-2">
              {i > 0 && (
                <span aria-hidden className="text-ink-300">
                  /
                </span>
              )}
              {isLast || !crumb.href ? (
                <span aria-current={isLast ? "page" : undefined} className={isLast ? "font-medium text-ink-900" : ""}>
                  {crumb.label}
                </span>
              ) : (
                <Link href={crumb.href} className="hover:text-text-brand transition-colors">
                  {crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
