import type { Metadata } from "next";
import { MapLandingPage } from "@/components/countries/MapLandingPage";
import { mapLandingCopy } from "@/lib/countries/map-landing-copy";
import { mapLandingAlternates, mapLandingOgImage } from "@/lib/countries/map-landing";
import { fitMetaDescription, fitSeoTitlePart, pageMetadata } from "@/lib/seo";
import { withAiMetadata } from "@/lib/seo/llm-meta";

const copy = mapLandingCopy("en");

const aiDescription =
  "Emigro visited-countries tracker: free Telegram mini app @emigro_ebot, world map, unlock share cards with photos and country numbers, EN/RU.";

export const metadata: Metadata = withAiMetadata(
  pageMetadata({
    title: fitSeoTitlePart(copy.metaTitle),
    description: fitMetaDescription(copy.metaDescription),
    path: "/en/map",
    locale: "en",
    ogImage: mapLandingOgImage("en"),
    ogImageAlt: copy.storyAlt,
    alternates: mapLandingAlternates("en"),
  }),
  { aiDescription, aiCategory: "travel-tool", path: "/en/map" }
);

export default function EnMapLandingPage() {
  return <MapLandingPage lang="en" />;
}