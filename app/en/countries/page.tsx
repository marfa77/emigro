import type { Metadata, Viewport } from "next";
import { CountriesApp } from "@/components/countries/CountriesApp";
import { COUNTRIES_FONT } from "@/components/countries/font";
import { LangProvider } from "@/components/countries/lang";
import { COPIES } from "@/lib/countries/copy";

export const metadata: Metadata = { title: COPIES.en.title, robots: { index: false, follow: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#1D4E9E" };

export default function CountriesPage() {
  return (
    <div className={`${COUNTRIES_FONT.en} min-h-dvh bg-azulejo-600`}>
      <LangProvider lang="en">
        <CountriesApp />
      </LangProvider>
    </div>
  );
}
