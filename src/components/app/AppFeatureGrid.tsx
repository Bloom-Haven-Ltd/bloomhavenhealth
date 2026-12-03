import { cn } from "@/lib/utils";
import { getAppById, type AppId } from "@/content/apps";
import { HiCheck } from "react-icons/hi2";

/**
 * AppFeatureGrid — what an app actually does, and nothing more (brief §10).
 *
 * Every entry here traces back to a screen or module in the corresponding
 * Flutter project (`bloomhealth/lib/features/...`, `bloom-partner/lib/features/...`).
 * That is also why the list is capped at six per app: past that point a feature
 * list stops being evidence and starts being padding, and the extras go into a
 * plainly-labelled secondary list instead of competing headlines.
 */
export function AppFeatureGrid({
  app,
  className,
  columns = 3,
}: {
  app: AppId;
  className?: string;
  columns?: 2 | 3;
}) {
  const product = getAppById(app);

  return (
    <div className={cn("space-y-stack", className)}>
      <ul
        className={cn(
          "grid list-none gap-card p-0",
          columns === 3 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2",
        )}
      >
        {product.features.map((feature) => (
          <li
            key={feature.title}
            className="flex flex-col gap-2 rounded-2xl border border-border bg-surface p-card shadow-card"
          >
            <h4 className="font-display text-h4 font-bold text-text-primary">
              {feature.title}
            </h4>
            <p className="text-body text-text-secondary">{feature.description}</p>
          </li>
        ))}
      </ul>

      {product.alsoInApp.length > 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-card">
          <h4 className="font-display text-body font-bold text-text-primary">
            Also in the {app === "patient" ? "app" : "workspace"}
          </h4>
          <ul className="mt-3 grid list-none gap-x-8 gap-y-2 p-0 sm:grid-cols-2">
            {product.alsoInApp.map((item) => (
              <li key={item} className="flex items-start gap-2 text-body-sm text-text-secondary">
                <HiCheck
                  aria-hidden
                  className="mt-1 size-4 shrink-0 text-text-brand"
                  strokeWidth={2}
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export default AppFeatureGrid;
