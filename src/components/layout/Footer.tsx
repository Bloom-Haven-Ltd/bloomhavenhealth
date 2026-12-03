import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import type { IconType } from "react-icons";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaTiktok, FaXTwitter } from "react-icons/fa6";
import { AppStoreButtons } from "@/components/app/AppStoreButtons";
import { HealthcareDisclaimer } from "@/components/ui/Trust";
import { ExternalLink } from "@/components/ui/Link";
import { SOCIAL_LINKS, type SocialPlatform } from "@/lib/site";

/**
 * Site footer.
 *
 * Five short groups — Company, Services, Resources, Legal, Get the app — plus the
 * standing healthcare disclaimer. Nothing links to a route that does not exist:
 * Terms of Service and Privacy Policy are now live. Cookies and a standalone
 * Disclaimer page are pending approved legal copy (Phase 2 report, deferred items).
 *
 * Server Component: no client state, no scroll listeners, no JS shipped.
 */

const COMPANY_LINKS = [
  { label: "About us", href: "/about" },
  { label: "Partners", href: "/partners" },
  { label: "Waitlist", href: "/waitlist" },
  { label: "Contact", href: "/contact" },
];

const SERVICE_LINKS = [
  { label: "Sexual Health", href: "/services#sexual-health" },
  { label: "Pharmacy Support", href: "/services#pharmacy-support" },
  { label: "Mental Wellness", href: "/services#mental-health" },
  { label: "All services", href: "/services" },
];

const RESOURCE_LINKS = [
  { label: "Articles", href: "/resources" },
  { label: "FAQs", href: "/faq" },
  { label: "Myths vs Facts", href: "/myths-vs-facts" },
];

const LEGAL_LINKS = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
];

const SOCIAL_ICONS: Record<SocialPlatform, IconType> = {
  facebook: FaFacebookF,
  instagram: FaInstagram,
  tiktok: FaTiktok,
  linkedin: FaLinkedinIn,
  x: FaXTwitter,
};

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  const headingId = `footer-${title.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <div>
      <h2 id={headingId} className="text-label font-bold uppercase tracking-[0.08em] text-text-muted">
        {title}
      </h2>
      <ul className="mt-4 space-y-2.5">
        {links.map((link) => (
          <li key={link.href + link.label}>
            <Link
              href={link.href}
              className="inline-block min-h-11 text-body-sm text-text-secondary transition-colors hover:text-text-brand"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-background-muted">
      <div className="container-page space-y-section py-section">
        <div className="grid grid-cols-2 gap-block lg:grid-cols-[1.4fr_repeat(3,1fr)_1.2fr]">
          <div className="col-span-2 max-w-xs space-y-stack md:col-span-1">
            <Link href="/" className="inline-flex rounded-md" aria-label="Bloom Haven Health — home">
              <Image
                src="/web-trans.png"
                alt="Bloom Haven Health"
                width={1670}
                height={420}
                sizes="(max-width: 767px) 151px, 191px"
                className="h-[38px] w-auto sm:h-12"
              />
            </Link>
            <p className="text-body-sm text-text-secondary">
              Youth-friendly sexual, reproductive and mental health support — private,
              judgement-free and built for how you actually live.
            </p>
            <ul className="flex gap-2" aria-label="Bloom Haven Health on social media">
              {SOCIAL_LINKS.map((social) => {
                const Icon = SOCIAL_ICONS[social.platform];
                return (
                  <li key={social.platform}>
                    <ExternalLink
                      href={social.href}
                      variant="footer"
                      notice={`opens ${social.label} in a new tab`}
                      className="size-11 rounded-full border border-border bg-surface text-text-secondary transition-colors hover:border-primary hover:text-text-brand [&>svg]:size-4"
                    >
                      <Icon aria-hidden className="size-4" />
                      <span className="sr-only">{social.label}</span>
                    </ExternalLink>
                  </li>
                );
              })}
            </ul>
          </div>

          <FooterColumn title="Company" links={COMPANY_LINKS} />
          <FooterColumn title="Services" links={SERVICE_LINKS} />
          <FooterColumn title="Resources" links={RESOURCE_LINKS} />

          <div className="space-y-4">
            <h2 className="text-label font-bold uppercase tracking-[0.08em] text-text-muted">
              Get the app
            </h2>
            <AppStoreButtons
              app="patient"
              size="sm"
              layout="column"
              placement="footer"
              showNotes={false}
            />
            <Link
              href="/get-the-app"
              className="text-body-sm text-text-brand underline underline-offset-4"
            >
              Availability and what each app does
            </Link>
          </div>
        </div>

        <HealthcareDisclaimer className="max-w-[var(--container-prose)]" />

        <div className="rule flex flex-col gap-4 pt-block md:flex-row md:items-center md:justify-between">
          <nav aria-label="Legal" className="flex flex-wrap gap-x-6 gap-y-2">
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="min-h-11 text-body-sm font-semibold text-text-secondary transition-colors hover:text-text-brand"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <p className="text-caption text-text-muted">
            © {new Date().getFullYear()} Bloom Haven Health. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
