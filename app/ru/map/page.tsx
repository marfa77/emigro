import type { Metadata } from "next";
import { MapLandingPage } from "@/components/countries/MapLandingPage";
import { mapLandingCopy } from "@/lib/countries/map-landing-copy";
import { mapLandingAlternates, mapLandingOgImage } from "@/lib/countries/map-landing";
import { fitMetaDescription, fitSeoTitlePart, pageMetadata } from "@/lib/seo";
import { withAiMetadata } from "@/lib/seo/llm-meta";

const copy = mapLandingCopy("ru");

const aiDescription =
  "Карта посещённых стран Emigro: бесплатное мини-приложение в Telegram @emigro_ebot, карточки «новая страна», EN/RU.";

export const metadata: Metadata = withAiMetadata(
  pageMetadata({
    title: fitSeoTitlePart(copy.metaTitle),
    description: fitMetaDescription(copy.metaDescription),
    path: "/ru/map",
    locale: "ru",
    ogImage: mapLandingOgImage("ru"),
    ogImageAlt: copy.storyAlt,
    alternates: mapLandingAlternates("ru"),
  }),
  { aiDescription, aiCategory: "travel-tool", path: "/ru/map" }
);

export default function RuMapLandingPage() {
  return <MapLandingPage lang="ru" />;
}