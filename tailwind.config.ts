import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./content/**/*.{md,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        "cal-display": ["var(--font-cal-display)", "system-ui", "sans-serif"],
        "cal-body": ["var(--font-cal-body)", "system-ui", "sans-serif"],
        ios: ["-apple-system", "BlinkMacSystemFont", "SF Pro Text", "SF Pro Display", "Segoe UI", "Helvetica Neue", "sans-serif"],
      },
      colors: {
        /** Porto calendar: cobalt of the tiles, granite of the streets, tram yellow for today. */
        azulejo: { 50: "#EEF3FB", 100: "#DCE6F6", 200: "#B5C9EC", 500: "#2F63B8", 600: "#1D4E9E", 700: "#173F82", 900: "#0F2A57" },
        granite: { 50: "#F4F5F7", 100: "#E8EAEE", 300: "#C3C8D0", 500: "#6B7380", 700: "#3B424C", 900: "#1C2026" },
        eletrico: { 300: "#F8D77A", 400: "#F5C542", 600: "#B88A0B" },
        corridor: {
          50: "#f0f7ff",
          100: "#e0effe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#2563eb",
          600: "#1d4ed8",
          700: "#1e40af",
          800: "#1e3a8a",
          900: "#1e3a5f",
        },
      },
    },
  },
  plugins: [],
};

export default config;
