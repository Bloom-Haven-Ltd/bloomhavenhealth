import Script from "next/script";
import { GA_MEASUREMENT_ID } from "@/lib/seo/config";

/**
 * Optional Google Analytics 4 loader.
 *
 * Renders nothing unless NEXT_PUBLIC_GA_MEASUREMENT_ID is set to a valid GA4
 * ID (G-XXXXXXXXXX). Page-view measurement only; the site's own events are
 * pushed to `window.dataLayer` by `@/lib/analytics` and never carry personal
 * or health information. This site has no authenticated routes, so no private
 * activity can be measured here.
 */
export function GoogleAnalytics() {
  if (!GA_MEASUREMENT_ID || !/^G-[A-Z0-9]+$/i.test(GA_MEASUREMENT_ID)) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_MEASUREMENT_ID}', { send_page_view: true });`}
      </Script>
    </>
  );
}
