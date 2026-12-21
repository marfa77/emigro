"use client";

import Script from "next/script";
import { useLayoutEffect, useState } from "react";
import { clarityProjectId } from "@/lib/analytics/clarity";
import { shouldSkipMarketingAnalytics } from "@/lib/analytics/skip-in-telegram-webapp";

function shouldLoadMicrosoftClarity(): boolean {
  if (shouldSkipMarketingAnalytics()) return false;
  if (process.env.NODE_ENV !== "production") return false;
  if (typeof window === "undefined") return false;

  const host = window.location.hostname;
  if (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.endsWith(".vercel.app")
  ) {
    return false;
  }

  return Boolean(clarityProjectId());
}

/** Microsoft Clarity session recordings — production www + satellite hosts only. */
export function MicrosoftClarity() {
  const projectId = clarityProjectId();
  const [enabled, setEnabled] = useState(false);

  useLayoutEffect(() => {
    if (shouldLoadMicrosoftClarity()) setEnabled(true);
  }, []);

  if (!enabled || !projectId) return null;

  return (
    <Script id="microsoft-clarity" strategy="lazyOnload">
      {`
        (function(c,l,a,r,i,t,y){
          c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
          t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
          y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
        })(window, document, "clarity", "script", "${projectId}");
      `}
    </Script>
  );
}