import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EMERGENCY_GUIDANCE } from "@/content/contact";
import { HiExclamationTriangle, HiPhoneArrowUpRight } from "react-icons/hi2";

// Used only by the crisis-helpline card commented out at the bottom of this
// component. Restore this import together with that block.
// import { ExternalLink } from "@/components/ui/Link";

/**
 * EmergencyNotice — the block a person in crisis needs before anything else.
 *
 * Server-rendered and placed above the contact form on `/contact`, because the
 * worst version of this page is someone in danger scrolling past a message box to
 * find out that nobody is watching it.
 *
 * The copy comes from `EMERGENCY_GUIDANCE`, whose comment records what was checked
 * and what was deliberately not published. One number, one directory link, and an
 * explicit statement that Bloom Haven is not an emergency service: a shorter list
 * of verified facts is safer here than a longer list of plausible ones (§32).
 *
 * ── Layout (redesigned 2026-10-03) ──────────────────────────────────────────
 * This is the one place on the site where a three-card feature grid is the wrong
 * shape: the three cards gave equal weight to "call 112 now" and to two sentences
 * of background, so the only action available looked like one option among three.
 * It is now a statement and a single action — a split panel, guidance on the left,
 * one dominant call button on the right — with the "outside Ghana" case kept as a
 * line of text under a hairline rule rather than promoted to a card.
 *
 * Two treatments are worth naming because they were both bugs before:
 *   * the emphasis classes were `border-danger/30 bg-danger-subtle/40 text-danger`,
 *     and none of those exist in `src/styles/tokens.css` — the error scale is
 *     `--color-error` / `--color-error-soft`. Tailwind v4 emits nothing for an
 *     unknown token, so the crisis block was rendering as a plain grey card.
 *   * the number was hard-coded as link text ("112") next to a label that already
 *     contained it, so the page had two sources of truth for the one digit string
 *     that has to be right. `primary.label` is now the only place it is written.
 *
 * The removed cards are commented out below rather than deleted, so restoring the
 * directory link is an un-comment, not a rewrite.
 */
export function EmergencyNotice() {
  return (
    <section className="section-tight bg-background" aria-labelledby="emergency-heading">
      <div className="container-page">
        {/* No padding override: `Card` already carries `p-card`, and stacking a
            second padding utility leaves the result to stylesheet order. */}
        <Card variant="outlined" className="border-error/25 bg-error-soft">
          <div className="grid gap-block lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-center">
            {/* What is true, said before anything else */}
            <div className="max-w-[var(--container-prose)]">
              <p className="eyebrow flex items-center gap-2">
                <HiExclamationTriangle aria-hidden className="size-4 shrink-0 text-error" />
                {/* Colour on the child: `eyebrow` already sets a colour, and one
                    utility fighting another is not something to leave to cascade
                    order. */}
                <span className="text-error">Emergency</span>
              </p>
              {/* h3 scale on purpose: every other section title on this page is
                  h2/h3-sized, and the most important notice here must not read as
                  the least prominent one. */}
              <h2
                id="emergency-heading"
                className="mt-3 font-display text-h3 font-bold text-balance text-text-primary"
              >
                {EMERGENCY_GUIDANCE.title}
              </h2>
              <p className="mt-3 text-body-lg leading-relaxed text-text-secondary">
                {EMERGENCY_GUIDANCE.body}
              </p>
            </div>

            {/* The only action this block can offer, sized like one. Radius sits
                one step below the panel's, so the nested corners look concentric. */}
            <div className="rounded-lg border border-error/20 bg-surface p-5 sm:p-6">
              <Button asChild variant="destructive" size="lg" fullWidth>
                <a href={EMERGENCY_GUIDANCE.primary.href}>
                  <HiPhoneArrowUpRight aria-hidden className="size-5" />
                  {EMERGENCY_GUIDANCE.primary.label}
                </a>
              </Button>
              <p className="mt-3 text-body-sm leading-relaxed text-text-secondary">
                {EMERGENCY_GUIDANCE.primary.description}
              </p>
            </div>
          </div>

          {/* Outside Ghana: guidance, not a destination. The rule spans the panel
              so it does not read as a truncated line; the text keeps a measure. */}
          <div className="mt-8 border-t border-error/20 pt-5">
            <p className="max-w-[var(--container-prose)] text-body-sm leading-relaxed text-text-secondary">
              <span className="font-semibold text-text-primary">
                {EMERGENCY_GUIDANCE.secondary.label}.
              </span>{" "}
              {EMERGENCY_GUIDANCE.secondary.description}
            </p>
          </div>

          {/* ─────────────────────────────────────────────────────────────────
              REMOVED FROM THE LAYOUT ON REQUEST (2026-10-03) — the two cards that
              sat beside the phone number. The grid above was
              `sm:grid-cols-3`; it is now a split panel.

              Still needed if the crisis directory goes back: the `ExternalLink`
              import at the top of this file.

              Card 2 — "Outside Ghana, use your local emergency number" (its copy
              now lives in the line above this block):

              <div className="rounded-xl border border-border bg-surface p-5">
                <h3 className="font-bold text-body-sm text-text-primary">
                  {EMERGENCY_GUIDANCE.secondary.label}
                </h3>
                <p className="mt-2 text-body-sm leading-relaxed text-text-secondary">
                  {EMERGENCY_GUIDANCE.secondary.description}
                </p>
              </div>

              Card 3 — confidential helplines by country (Befrienders Worldwide).
              Note before restoring: this is the only outbound crisis-support link
              on the site, and §32 kept it deliberately in place of asserting a
              helpline Bloom Haven could not staff.

              <div className="rounded-xl border border-border bg-surface p-5">
                <h3 className="font-bold text-body-sm text-text-primary">
                  {EMERGENCY_GUIDANCE.crisis.label}
                </h3>
                <p className="mt-2 text-body-sm leading-relaxed text-text-secondary">
                  {EMERGENCY_GUIDANCE.crisis.description}
                </p>
                {EMERGENCY_GUIDANCE.crisis.href ? (
                  <ExternalLink
                    href={EMERGENCY_GUIDANCE.crisis.href}
                    variant="cta"
                    className="mt-3"
                  >
                    befrienders.org
                  </ExternalLink>
                ) : null}
              </div>
              ───────────────────────────────────────────────────────────────── */}
        </Card>
      </div>
    </section>
  );
}

export default EmergencyNotice;
