import { cn } from "@/lib/utils";

/**
 * Skeleton — shape-matched loading placeholder.
 *
 * A single pulse treatment for the whole site; the reduced-motion query in
 * tokens.css stops the pulse and leaves a static grey block.
 */
export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading"
      className={cn("animate-pulse rounded-md bg-border", className)}
      {...props}
    />
  );
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn("space-y-2", className)} aria-hidden>
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          className={cn("h-4", index === lines - 1 ? "w-2/3" : "w-full")}
        />
      ))}
    </div>
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      className={cn("rounded-xl border border-border bg-surface p-card", className)}
      aria-hidden
    >
      <Skeleton className="mb-stack h-12 w-12 rounded-lg" />
      <Skeleton className="mb-3 h-6 w-1/2" />
      <SkeletonText lines={3} />
    </div>
  );
}
