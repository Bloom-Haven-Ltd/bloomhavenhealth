import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { SITE_URL } from "@/lib/site";
import { Analytics } from "@vercel/analytics/next";

/**
 * Typography — two families, both loaded by next/font (no external requests
 * at runtime). Weights are declared explicitly: only these are downloaded.
 *   --font-headline → Bricolage Grotesque (display / headings, 500–800)
 *   --font-body     → Plus Jakarta Sans   (UI + reading text, 400–700)
 * Consumed by src/styles/tokens.css as --font-display / --font-sans.
 */
const headline = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-headline",
  display: "swap",
});

const body = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Bloom Haven | Safe Sexual & Mental Health Space",
  description: "A digital platform focused on sexual and mental health for young adults. Private, compassionate, and stigma-free care.",
  keywords: "sexual health, reproductive health, mental wellness, young adults, digital health, compassionate care",
  applicationName: "Bloom Haven Health",
  openGraph: {
    title: "Bloom Haven",
    description: "Your health journey, your way. Stigma-free support for young adults.",
    type: "website",
    url: SITE_URL,
    siteName: "Bloom Haven",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bloom Haven",
    description: "Digital health platform for young adults.",
  },
};

export const viewport: Viewport = {
  themeColor: "#008080",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${headline.variable} ${body.variable}`}>
      <body className="font-sans antialiased">
        <MotionProvider>
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main id="main-content" className="flex-1 pt-20">
              {children}
            </main>
            <Footer />
          </div>
        </MotionProvider>
        <Analytics />
      </body>
    </html>
  );
}
