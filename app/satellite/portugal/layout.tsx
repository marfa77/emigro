import type { Metadata } from "next";
import { PORTUGAL_HUB_HOST, PORTUGAL_SATELLITE } from "@/lib/satellite/portugal";
import { PortugalSatelliteFooter, PortugalSatelliteHeader } from "@/components/satellite/PortugalSatelliteLayout";

export const metadata: Metadata = {
  metadataBase: new URL(`https://${PORTUGAL_HUB_HOST}`),
  title: {
    default: `${PORTUGAL_SATELLITE.title} | Emigro`,
    template: `%s | Emigro PT`,
  },
  description: PORTUGAL_SATELLITE.tagline,
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: [{ url: "/favicon.svg" }],
  },
};

/** Runs before the header paints. The bot opens this site inside Telegram; the site nav stays on the public web. */
const TG_APP_BOOT = `(function(){try{var tg=/[?&]app=1(?:&|$)/.test(location.search)||/Telegram/i.test(navigator.userAgent)||!!window.TelegramWebviewProxy;if(tg)document.documentElement.classList.add("tg-calendar");}catch(e){}})();`;

export default function PortugalSatelliteRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: TG_APP_BOOT }} />
      <PortugalSatelliteHeader />
      {children}
      <PortugalSatelliteFooter />
    </>
  );
}
