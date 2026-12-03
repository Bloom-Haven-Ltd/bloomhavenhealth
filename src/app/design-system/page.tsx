import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Alert } from "@/components/ui/Alert";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Accordion, AccordionItem } from "@/components/ui/Accordion";
import { Skeleton } from "@/components/ui/Skeleton";
import { TrustBadge, HealthcareDisclaimer, StatusPill } from "@/components/ui/Trust";
import { AppStoreButtons } from "@/components/app/AppStoreButtons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Input, Textarea, Select, Checkbox, FormField } from "@/components/ui/form";
import { HiHeart, HiShieldCheck } from "react-icons/hi2";

export const metadata: Metadata = {
  title: "Design System (Internal)",
  robots: "noindex, nofollow",
};

// Dev-only: 404 in production builds.

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <div className="container-page section-tight space-y-section">
      <h1 className="font-display text-display font-bold">Design System</h1>
      <p className="text-body-lg text-text-secondary max-w-prose">
        Living component catalogue. This page is only available in development
        and excluded from search engines.
      </p>

      {/* ─────────────────── Colour Tokens */}
      <section className="space-y-6">
        <h2 className="font-display text-h2 font-bold">Colour</h2>
        <div className="flex flex-wrap gap-4">
          {[
            { name: "primary", cls: "bg-primary" },
            { name: "primary-soft", cls: "bg-primary-soft" },
            { name: "secondary", cls: "bg-secondary" },
            { name: "secondary-soft", cls: "bg-secondary-soft" },
            { name: "accent", cls: "bg-accent" },
            { name: "highlight", cls: "bg-highlight" },
            { name: "success", cls: "bg-success" },
            { name: "warning", cls: "bg-warning" },
            { name: "error", cls: "bg-error" },
            { name: "info", cls: "bg-info" },
            { name: "surface", cls: "bg-surface border" },
            { name: "background-muted", cls: "bg-background-muted" },
          ].map((swatch) => (
            <div key={swatch.name} className="flex flex-col items-center gap-2">
              <div className={`size-14 rounded-xl shadow-subtle ${swatch.cls}`} />
              <span className="text-caption text-text-secondary">{swatch.name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ─────────────────── Typography */}
      <section className="space-y-6">
        <h2 className="font-display text-h2 font-bold">Typography</h2>
        <div className="space-y-4">
          <p className="text-display font-display">Display</p>
          <p className="text-h1 font-display">Heading 1</p>
          <p className="text-h2 font-display">Heading 2</p>
          <p className="text-h3 font-display">Heading 3</p>
          <p className="text-h4 font-display">Heading 4</p>
          <p className="text-body-lg">Body Large — The quick brown fox jumps over the lazy dog.</p>
          <p className="text-body">Body — The quick brown fox jumps over the lazy dog.</p>
          <p className="text-body-sm text-text-secondary">Body Small — secondary text.</p>
          <p className="text-caption text-text-muted">Caption — meta / hints.</p>
          <p className="text-label font-semibold">Label — form / nav.</p>
          <p className="eyebrow">Eyebrow — section kicker.</p>
        </div>
      </section>

      {/* ─────────────────── Buttons */}
      <section className="space-y-6">
        <h2 className="font-display text-h2 font-bold">Buttons</h2>
        <div className="flex flex-wrap gap-4 items-center">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
        </div>
        <div className="flex flex-wrap gap-4 items-center">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
          <Button isLoading>Loading</Button>
          <Button disabled>Disabled</Button>
        </div>
      </section>

      {/* ─────────────────── Cards */}
      <section className="space-y-6">
        <h2 className="font-display text-h2 font-bold">Cards</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader><CardTitle>Default</CardTitle><CardDescription>No elevation</CardDescription></CardHeader>
            <CardContent>Body content.</CardContent>
          </Card>
          <Card variant="elevated">
            <CardHeader><CardTitle>Elevated</CardTitle></CardHeader>
            <CardContent>Shadow card.</CardContent>
          </Card>
          <Card variant="brand">
            <CardHeader><CardTitle>Brand</CardTitle></CardHeader>
            <CardContent>Primary fill.</CardContent>
          </Card>
        </div>
      </section>

      {/* ─────────────────── Badges */}
      <section className="space-y-6">
        <h2 className="font-display text-h2 font-bold">Badges</h2>
        <div className="flex flex-wrap gap-3">
          <Badge>Default</Badge>
          <Badge variant="success">Success</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="error">Error</Badge>
          <Badge variant="info">Info</Badge>
          <Badge variant="brand">Brand</Badge>
        </div>
      </section>

      {/* ─────────────────── Alerts */}
      <section className="space-y-6">
        <h2 className="font-display text-h2 font-bold">Alerts</h2>
        <div className="space-y-4 max-w-prose">
          <Alert tone="info" title="Heads up">Informational message.</Alert>
          <Alert tone="success" title="Done">Everything worked.</Alert>
          <Alert tone="warning" title="Careful">Something needs attention.</Alert>
          <Alert tone="error" title="Error">Something went wrong.</Alert>
        </div>
      </section>

      {/* ─────────────────── Form Controls */}
      <section className="space-y-6">
        <h2 className="font-display text-h2 font-bold">Forms</h2>
        <div className="max-w-md space-y-6">
          <FormField label="Text input" description="Standard field.">
            <Input placeholder="Type here" />
          </FormField>
          <FormField label="Email" required>
            <Input type="email" placeholder="you@example.com" />
          </FormField>
          <FormField label="Textarea">
            <Textarea placeholder="Longer text" rows={3} />
          </FormField>
          <FormField label="Select">
            <Select>
              <option>Option A</option>
              <option>Option B</option>
            </Select>
          </FormField>
          <Checkbox label="I agree to the terms" />
        </div>
      </section>

      {/* ─────────────────── Accordion */}
      <section className="space-y-6">
        <h2 className="font-display text-h2 font-bold">Accordion</h2>
        <div className="max-w-prose">
          <Accordion multiple defaultValue="a1">
            <AccordionItem value="a1" label="First question">
              <p className="text-text-secondary">Answer to the first question.</p>
            </AccordionItem>
            <AccordionItem value="a2" label="Second question">
              <p className="text-text-secondary">Answer to the second question.</p>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* ─────────────────── Skeleton */}
      <section className="space-y-6">
        <h2 className="font-display text-h2 font-bold">Skeleton</h2>
        <div className="space-y-3 max-w-md">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      </section>

      {/* ─────────────────── Trust & Status */}
      <section className="space-y-6">
        <h2 className="font-display text-h2 font-bold">Trust &amp; Status</h2>
        <div className="flex flex-wrap gap-4">
          <TrustBadge label="Privacy First" icon={<HiShieldCheck />} tone="brand" />
          <TrustBadge label="Verified" icon={<HiHeart />} tone="neutral" />
          <StatusPill label="Open" status="open" />
          <StatusPill label="Closed" status="closed" />
        </div>
        <HealthcareDisclaimer />
      </section>

      {/* ─────────────────── App Download */}
      <section className="space-y-6">
        <h2 className="font-display text-h2 font-bold">App Store Buttons</h2>
        <p className="text-body-sm text-text-secondary">
          Availability-aware: a platform with a verified store listing renders a
          link, everything else renders the honest “Coming soon” state.
        </p>
        <AppStoreButtons app="patient" placement="design-system" />
        <AppStoreButtons app="partner" placement="design-system" />
      </section>

      {/* ─────────────────── Section Heading */}
      <section className="space-y-6">
        <h2 className="font-display text-h2 font-bold">SectionHeading</h2>
        <SectionHeading eyebrow="Eyebrow" title="Section Title" description="Optional description below the title." />
      </section>
    </div>
  );
}
