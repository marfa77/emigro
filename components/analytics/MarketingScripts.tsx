"use client";

import Script from "next/script";
import { useLayoutEffect, useState } from "react";
import { shouldSkipMarketingAnalytics } from "@/lib/analytics/skip-in-telegram-webapp";

const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "G-9PYSNNXYLY";

/** GA + Ahrefs — public site only; skip in Telegram calendar Mini App. */
export function MarketingScripts() {
  const [enabled, setEnabled] = useState(false);

  useLayoutEffect(() => {
    if (!shouldSkipMarketingAnalytics()) setEnabled(true);
  }, []);

  if (!enabled) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="lazyOnload"
      />
      <Script id="google-analytics" strategy="lazyOnload">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}');
        `}
      </Script>
      <Script
        src="https://analytics.ahrefs.com/analytics.js"
        data-key="dRBcrY3DcqZxP4UJpw1KAg"
        strategy="lazyOnload"
      />
    </>
  );
}