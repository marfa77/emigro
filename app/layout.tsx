import { Analytics } from "@vercel/analytics/react";
import { headers } from "next/headers";
import Script from "next/script";
import { Suspense } from "react";
import "./globals.css";
import { HTML_UI_LOCALE_HEADER, type HtmlUiLocale } from "@/lib/locale";
import { rootMetadata } from "@/lib/seo";
import { GlobalJsonLd } from "@/components/seo/GlobalJsonLd";
import { WizardFunnelTracker } from "@/components/analytics/WizardFunnelTracker";
import { SiteAnalytics } from "@/components/analytics/SiteAnalytics";
import { YandexMetrika } from "@/components/analytics/YandexMetrika";
import { MarketingScripts } from "@/components/analytics/MarketingScripts";
import { MicrosoftClarity } from "@/components/analytics/MicrosoftClarity";

export const metadata = rootMetadata();

function resolveHtmlLang(headerValue: string | null): HtmlUiLocale {
  if (headerValue === "en" || headerValue === "es" || headerValue === "fr" || headerValue === "ru") {
    return headerValue;
  }
  return "ru";
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const headerStore = await headers();
  const lang = resolveHtmlLang(headerStore.get(HTML_UI_LOCALE_HEADER));

  return (
    <html lang={lang}>
      <head>
        <Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <GlobalJsonLd />
        {children}
        <Suspense fallback={null}>
          <MarketingScripts />
          <MicrosoftClarity />
          <SiteAnalytics />
          <YandexMetrika />
          <WizardFunnelTracker />
        </Suspense>
        <Analytics />
      </body>
    </html>
  );
}
