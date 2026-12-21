import { Analytics } from "@vercel/analytics/react";
import Script from "next/script";
import { Suspense } from "react";
import "./globals.css";
import { rootMetadata } from "@/lib/seo";
import { GlobalJsonLd } from "@/components/seo/GlobalJsonLd";
import { WizardFunnelTracker } from "@/components/analytics/WizardFunnelTracker";
import { SiteAnalytics } from "@/components/analytics/SiteAnalytics";
import { YandexMetrika } from "@/components/analytics/YandexMetrika";
import { MarketingScripts } from "@/components/analytics/MarketingScripts";
import { MicrosoftClarity } from "@/components/analytics/MicrosoftClarity";

export const metadata = rootMetadata();

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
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
