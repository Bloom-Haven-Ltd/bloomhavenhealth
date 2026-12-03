import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Our Services | Bloom Health Support",
  description: "Explore our specialized support for Sexual Health, Pharmacy Services, and Mental Wellness. Built with privacy and empathy at the core.",
  openGraph: {
    title: "Bloom Health Services",
    description: "Care designed for how you live. Stigma-free support at your fingertips.",
  }
};

export default function ServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
