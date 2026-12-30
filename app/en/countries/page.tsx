import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { CountriesApp } from "@/components/countries/CountriesApp";
import { COPY } from "@/lib/countries/copy";

const font = Schibsted_Grotesk({ subsets: ["latin", "latin-ext"], weight: ["500", "700", "800"], display: "swap" });

// Closed to search until launch.
export const metadata: Metadata = { title: COPY.title, robots: { index: false, follow: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#1D4E9E" };

export default function CountriesPage() {
  return (
    <div className={`${font.className} min-h-dvh bg-azulejo-600`}>
      <CountriesApp />
    </div>
  );
}
