import { Onest, Unbounded } from "next/font/google";

/** Calendar only. Unbounded for dates and headings, Onest for reading. Both carry Cyrillic. */
export const calDisplay = Unbounded({
  subsets: ["latin", "cyrillic"],
  weight: ["500", "700"],
  variable: "--font-cal-display",
  display: "swap",
});

export const calBody = Onest({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cal-body",
  display: "swap",
});

export const calFontClass = `${calDisplay.variable} ${calBody.variable} font-cal-body`;
