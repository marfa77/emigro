import localFont from "next/font/local";

/** Bundled OFL fonts — avoids flaky fonts.gstatic.com fetches during Vercel builds. */
const latin = localFont({
  src: [
    {
      path: "../../assets/countries-mark-fonts/Schibsted-Grotesk-700.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../assets/countries-mark-fonts/Schibsted-Grotesk-700.ttf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../assets/countries-mark-fonts/Schibsted-Grotesk-800.ttf",
      weight: "800",
      style: "normal",
    },
  ],
  display: "swap",
});

const cyrillic = localFont({
  src: [
    { path: "../../assets/countries-mark-fonts/Onest-700.ttf", weight: "500", style: "normal" },
    { path: "../../assets/countries-mark-fonts/Onest-700.ttf", weight: "700", style: "normal" },
    { path: "../../assets/countries-mark-fonts/Onest-800.ttf", weight: "800", style: "normal" },
  ],
  display: "swap",
});

export const COUNTRIES_FONT = { en: latin.className, ru: cyrillic.className };