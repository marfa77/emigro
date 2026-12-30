import { Onest, Schibsted_Grotesk } from "next/font/google";

const latin = Schibsted_Grotesk({ subsets: ["latin", "latin-ext"], weight: ["500", "700", "800"], display: "swap" });
// Schibsted Grotesk has no Cyrillic.
const cyrillic = Onest({ subsets: ["cyrillic", "latin"], weight: ["500", "700", "800"], display: "swap" });

export const COUNTRIES_FONT = { en: latin.className, ru: cyrillic.className };
