import type { Metadata } from "next";
import type { SiteLocale } from "@/lib/locale";
import { withAiMetadata } from "@/lib/seo/llm-meta";
import { esHreflangAlternates, frHreflangAlternates, hreflangAlternates } from "@/lib/seo/hreflang";
import { publicSiteUrl } from "@/lib/site-url";

export {
  hreflangAlternates,
  esHreflangAlternates,
  frHreflangAlternates,
  corridorHreflangTag,
  paginationRobots,
} from "@/lib/seo/hreflang";

/** 1200×630 JPG — supported by Twitter/X, Threads, Facebook (not SVG). */
export const DEFAULT_OG_IMAGE = "/images/og/emigro-card-2026-11.jpg";
export const SITE_NAME = "Emigro";
const TITLE_SUFFIX = ` | ${SITE_NAME}`;
/** Visible title budget before Next.js appends ` | Emigro`. 51 + 9 (" | Emigro") = 60 chars total. */
export const MAX_TITLE_PART = 51;
export const MAX_TITLE_ABSOLUTE = 60;

type SocialImageSize = { width: number; height: number };

const SOCIAL_IMAGE_SIZES: Record<string, SocialImageSize> = {
  "/images/og/emigro-card-2026-11.jpg": { width: 1200, height: 630 },
  "/images/og/camino-porto-spring-2027.jpg": { width: 1200, height: 630 },
  "/images/og/og-default.jpg": { width: 1200, height: 630 },
  "/images/og/news-digest.jpg": { width: 1200, height: 630 },
  "/images/og/guides-index.jpg": { width: 1200, height: 630 },
  "/images/og/guide-byudzhet-relokatsii-evropa-2026-po-stranam.jpg": { width: 1200, height: 630 },
  "/images/og/guide-digital-nomad-vizy-evropy-sravnenie-2026.jpg": { width: 1200, height: 630 },
  "/images/og/guide-vnj-germaniya-2026.jpg": { width: 1200, height: 630 },
  "/images/og/guide-kuda-pereehat-iz-rossii-2026-evropa-vnj.jpg": { width: 1200, height: 630 },
  "/images/og/guide-otkaz-v-natsionalnoy-vize-konsulstvo-2026.jpg": { width: 1200, height: 630 },
  "/images/og/guide-relokatsiya-s-detmi-evropa-shkoly-vnj-2026.jpg": { width: 1200, height: 630 },
  "/images/og/guide-ukraintsy-belorusy-vremennaya-zashchita-vs-vnj-2026.jpg": { width: 1200, height: 630 },
  "/images/og/guide-vnj-bez-raboty-passivnyy-dohod-sberezheniya-2026.jpg": { width: 1200, height: 630 },
  "/images/og/guide-vnj-portugaliya-d8-d7-grazhdanstvo-2026.jpg": { width: 1200, height: 630 },
  "/images/og/guide-vossoedinenie-semi-evropa-2026.jpg": { width: 1200, height: 630 },
  "/images/emigro-main-hero.webp": { width: 1200, height: 800 },
  "/images/emigro-news-digest-portugal.webp": { width: 1200, height: 800 },
};

function socialImageSize(path: string): SocialImageSize {
  const known = SOCIAL_IMAGE_SIZES[path];
  if (known) return known;
  if (path.startsWith("/images/og/corridor-") && path.endsWith(".jpg")) return { width: 1200, height: 630 };
  if (path.startsWith("/images/og/guide-") && path.endsWith(".jpg")) return { width: 1200, height: 630 };
  if (path.startsWith("/images/community-notes/") && path.endsWith(".webp")) return { width: 1200, height: 630 };
  if (path.startsWith("/api/community-notes/hero/")) return { width: 1200, height: 630 };
  return { width: 1200, height: 630 };
}

const SEO_DESC_SUFFIX_RU =
  " Emigro: wizard подбора маршрута, справочники коридоров и еженедельные новости для русскоязычных релокантов.";
const SEO_DESC_SUFFIX_ES =
  " Emigro: guías de residencia España/Portugal para hispanohablantes LATAM, con fuentes oficiales.";
const SEO_DESC_SUFFIX_FR =
  " Emigro: guides résidence France pour Afrique francophone, sources officielles.";

const TRAILING_SEPARATORS_RE = /[\s,;:·—–\-/(+&]+$/;

function truncateAtWord(text: string, max: number, suffix = "…"): string {
  const trimmed = text.trim();
  if (trimmed.length <= max) return trimmed;
  const slice = trimmed.slice(0, max - suffix.length);
  const lastSpace = slice.lastIndexOf(" ");
  const cut = lastSpace > max * 0.6 ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(TRAILING_SEPARATORS_RE, "")}${suffix}`;
}

/** Cuts a title at the last whole phrase (« — », «: », «, ») so SERP never shows a dangling fragment. */
function truncateAtPhrase(text: string, max: number): string {
  const trimmed = text.trim();
  if (trimmed.length <= max) return trimmed;
  const window = trimmed.slice(0, max + 1);
  const boundary = Math.max(
    window.lastIndexOf(" — "),
    window.lastIndexOf(" – "),
    window.lastIndexOf(": "),
    window.lastIndexOf(", "),
    window.lastIndexOf(" · "),
  );
  if (boundary >= max * 0.5) return trimmed.slice(0, boundary).replace(TRAILING_SEPARATORS_RE, "");
  return truncateAtWord(trimmed, max, "");
}

/** Meta description: min ~120 for crawlers, target ≤160. */
export function fitMetaDescription(
  text: string,
  min = 120,
  max = 160,
  locale: SiteLocale = "ru",
): string {
  let base = text.replace(/\s+/g, " ").trim();
  const pad =
    locale === "es" ? SEO_DESC_SUFFIX_ES : locale === "fr" ? SEO_DESC_SUFFIX_FR : SEO_DESC_SUFFIX_RU;
  const extra =
    locale === "es"
      ? " Revise el evaluador LATAM → España y Portugal en Emigro."
      : locale === "fr"
        ? " Consultez les hubs Maroc / Algérie / Tunisie / Sénégal → France."
        : " Проверьте маршрут ВНЖ через hub wizard.";
  if (base.length > max) return truncateAtWord(base, max);
  for (const tail of [pad, extra]) {
    if (base.length >= min) break;
    const candidate = `${base}${tail}`.replace(/\s+/g, " ").trim();
    if (candidate.length <= max) base = candidate;
  }
  return base;
}

export function fitSeoTitlePart(text: string, max = MAX_TITLE_PART): string {
  const cleaned = text.replace(/\s*\|\s*Emigro\s*$/i, "").trim();
  return truncateAtPhrase(cleaned, max);
}

export function fitSeoTitleAbsolute(text: string, max = MAX_TITLE_ABSOLUTE): string {
  return truncateAtWord(text.trim(), max);
}

/** News articles: cut at phrase boundaries without a trailing ellipsis in SERP HTML. */
export function fitNewsSeoTitleAbsolute(text: string, max = MAX_TITLE_ABSOLUTE): string {
  return truncateAtPhrase(text.trim(), max);
}

export function pageUrl(path: string): string {
  const origin = publicSiteUrl();
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}

function socialImagePath(ogImage: string): string {
  if (!ogImage.startsWith("http")) return ogImage.startsWith("/") ? ogImage : `/${ogImage}`;
  try {
    return new URL(ogImage).pathname;
  } catch {
    return ogImage;
  }
}

function socialImageType(ogImage: string): string | undefined {
  const path = socialImagePath(ogImage).toLowerCase();
  if (path.endsWith(".jpg") || path.endsWith(".jpeg")) return "image/jpeg";
  if (path.endsWith(".png")) return "image/png";
  if (path.endsWith(".webp")) return "image/webp";
  if (path.startsWith("/api/community-notes/hero/")) return "image/webp";
  // Next.js file-convention OG routes (e.g. /ru/news/{slug}/opengraph-image)
  if (path.endsWith("/opengraph-image") || path.includes("/opengraph-image?")) return "image/png";
  if (path.endsWith(".svg")) return "image/svg+xml";
  return undefined;
}

export function socialImageMetadata(ogImage = DEFAULT_OG_IMAGE, alt = SITE_NAME) {
  const path = socialImagePath(ogImage);
  const size = socialImageSize(path);
  const type = socialImageType(ogImage);
  const origin = publicSiteUrl();
  const absUrl = ogImage.startsWith("http") ? ogImage : `${origin}${path.startsWith("/") ? path : `/${path}`}`;
  return { url: absUrl, secureUrl: absUrl, ...size, ...(type ? { type } : {}), alt };
}

function twitterSiteMetadata(): Pick<NonNullable<Metadata["twitter"]>, "site" | "creator"> {
  const site = process.env.NEXT_PUBLIC_TWITTER_SITE?.trim();
  const creator = process.env.NEXT_PUBLIC_TWITTER_CREATOR?.trim();
  return {
    ...(site ? { site } : {}),
    ...(creator ? { creator } : {}),
  };
}

function withSocialImages(metadata: Metadata, ogImage = DEFAULT_OG_IMAGE, alt = SITE_NAME): Metadata {
  const image = socialImageMetadata(ogImage, alt);
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      images: [image],
    },
    twitter: {
      ...metadata.twitter,
      ...twitterSiteMetadata(),
      card: "summary_large_image",
      images: [image],
    },
  };
}

/** News article metadata with explicit canonical, og:url, and index robots. */
export function buildNewsArticleMetadata(input: {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
  ogImageAlt?: string;
  keywords?: string[];
  publishedTime?: string;
  modifiedTime?: string;
  tags?: string[];
  robots?: Metadata["robots"];
}): Metadata {
  const canonicalUrl = pageUrl(input.path);
  const base = pageMetadata({
    title: input.title,
    description: input.description,
    path: input.path,
    ogImage: input.ogImage,
    ogImageAlt: input.ogImageAlt,
    titleAbsolute: true,
  });

  return {
    ...base,
    ...(input.keywords?.length ? { keywords: input.keywords } : {}),
    ...(input.robots ? { robots: input.robots } : {}),
    alternates: hreflangAlternates(input.path),
    openGraph: {
      ...base.openGraph,
      url: canonicalUrl,
      type: "article",
      ...(input.publishedTime ? { publishedTime: input.publishedTime } : {}),
      ...(input.modifiedTime ? { modifiedTime: input.modifiedTime } : {}),
      ...(input.tags?.length ? { tags: input.tags } : {}),
    },
  };
}

/** Article metadata with explicit absolute canonical + og:url (guides, long-form). */
export function buildGuideArticleMetadata(input: {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
  ogImageAlt?: string;
  keywords?: string[];
  publishedTime?: string;
  modifiedTime?: string;
  aiDescription?: string;
  aiCategory?: string;
  locale?: SiteLocale | "en";
  esHreflang?: { originIso?: string; destinationIso?: string };
  /** FR-only regional tags (fr-MA, fr-FR). Ignored for ru/es. */
  frHreflang?: { originIso?: string; destinationIso?: string };
  /** When set, replaces default single-locale hreflang. */
  alternates?: Metadata["alternates"];
}): Metadata {
  const canonicalUrl = pageUrl(input.path);
  const locale =
    input.locale ??
    (input.path.startsWith("/es") ? "es" : input.path.startsWith("/fr") ? "fr" : input.path.startsWith("/en") ? "en" : "ru");
  const base = pageMetadata({
    title: input.title,
    description: input.description,
    path: input.path,
    ogImage: input.ogImage,
    ogImageAlt: input.ogImageAlt,
    locale,
    esHreflang: input.esHreflang,
    frHreflang: input.frHreflang,
  });

  const metadata: Metadata = {
    ...base,
    ...(input.keywords?.length ? { keywords: input.keywords } : {}),
    alternates:
      input.alternates ??
      (locale === "es"
        ? esHreflangAlternates(input.path, input.esHreflang)
        : locale === "fr"
          ? frHreflangAlternates(input.path, input.frHreflang)
          : locale === "en"
            ? { canonical: canonicalUrl, languages: { en: canonicalUrl, "x-default": canonicalUrl } }
            : hreflangAlternates(input.path)),
    openGraph: {
      ...base.openGraph,
      url: canonicalUrl,
      type: "article",
      ...(input.publishedTime ? { publishedTime: input.publishedTime } : {}),
      ...(input.modifiedTime ? { modifiedTime: input.modifiedTime } : {}),
    },
  };

  if (input.aiDescription) {
    return withAiMetadata(metadata, {
      aiDescription: input.aiDescription,
      aiCategory: input.aiCategory ?? "relocation-guide",
      path: input.path,
    });
  }

  return metadata;
}

export function pageMetadata(input: {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
  ogImage?: string;
  ogImageAlt?: string;
  /** Use when title already includes branding or must not get ` | Emigro`. */
  titleAbsolute?: boolean;
  aiDescription?: string;
  aiCategory?: string;
  /** Corridor / transit urlSegment for ru-{country} hreflang. */
  countrySegment?: string;
  /** Public locale surface. Defaults to ru; ES/FR/EN use locale hreflang + OG locale. */
  locale?: SiteLocale | "en";
  /** ES-only regional tags (es-UY, es-ES). Ignored for ru/fr. */
  esHreflang?: { originIso?: string; destinationIso?: string };
  /** FR-only regional tags (fr-MA, fr-FR). Ignored for ru/es. */
  frHreflang?: { originIso?: string; destinationIso?: string };
  /** When set, replaces default single-locale hreflang. */
  alternates?: Metadata["alternates"];
}): Metadata {
  const locale =
    input.locale ??
    (input.path.startsWith("/es") ? "es" : input.path.startsWith("/fr") ? "fr" : input.path.startsWith("/en") ? "en" : "ru");
  const url = pageUrl(input.path);
  const description = fitMetaDescription(input.description, 120, 160, locale === "en" ? "ru" : locale);
  const titleValue = input.titleAbsolute
    ? fitSeoTitleAbsolute(input.title)
    : fitSeoTitlePart(input.title);
  const title = input.titleAbsolute ? { absolute: titleValue } : titleValue;
  const ogImage = input.ogImage ?? DEFAULT_OG_IMAGE;
  const alternates =
    input.alternates ??
    (locale === "es"
      ? esHreflangAlternates(input.path, input.esHreflang)
      : locale === "fr"
        ? frHreflangAlternates(input.path, input.frHreflang)
        : locale === "en"
          ? { canonical: url, languages: { en: url, "x-default": url } }
          : hreflangAlternates(input.path, input.countrySegment));
  const ogLocale =
    locale === "es"
      ? input.esHreflang?.originIso
        ? `es_${input.esHreflang.originIso.toUpperCase()}`
        : "es_ES"
      : locale === "fr"
        ? input.frHreflang?.originIso
          ? `fr_${input.frHreflang.originIso.toUpperCase()}`
          : "fr_FR"
        : locale === "en"
          ? "en_US"
          : "ru_RU";

  const metadata = withSocialImages(
    {
      title,
      description,
      alternates,
      robots: input.noIndex ? { index: false, follow: false } : { index: true, follow: true },
      openGraph: {
        title: typeof titleValue === "string" ? titleValue : input.title,
        description,
        url,
        siteName: SITE_NAME,
        locale: ogLocale,
        type: "website",
      },
      twitter: {
        title: typeof titleValue === "string" ? titleValue : input.title,
        description,
      },
    },
    ogImage,
    input.ogImageAlt
  );

  if (input.aiDescription) {
    return withAiMetadata(metadata, {
      aiDescription: input.aiDescription,
      aiCategory: input.aiCategory ?? "relocation-corridor",
      path: input.path,
    });
  }

  return metadata;
}

export function rootMetadata(): Metadata {
  const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
  const yandexVerification = process.env.NEXT_PUBLIC_YANDEX_VERIFICATION?.trim();
  const verification: Metadata["verification"] = {};
  if (yandexVerification) verification.yandex = yandexVerification;
  if (googleVerification) verification.google = googleVerification;

  return withAiMetadata(
    withSocialImages({
      metadataBase: new URL(publicSiteUrl()),
      title: {
        default: "Emigro — навигатор релокации в Европу",
        template: `%s${TITLE_SUFFIX}`,
      },
      description: fitMetaDescription(
        "Коридорный навигатор для русскоязычных: маршруты ВНЖ, wizard подбора, справочник и еженедельные новости по Европе."
      ),
      icons: {
        icon: [
          { url: "/favicon.ico", sizes: "any" },
          { url: "/favicon.svg", type: "image/svg+xml" },
          { url: "/icon-120.png", sizes: "120x120", type: "image/png" },
          { url: "/icon-32.png", sizes: "32x32", type: "image/png" },
        ],
        apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
        shortcut: [{ url: "/favicon.ico" }],
      },
      ...(Object.keys(verification).length ? { verification } : {}),
    }),
    {
      aiDescription:
        "Emigro is a residence/relocation navigator for RU/BY/UA/KZ, LATAM→ES/PT, and Afrique→FR corridors. Cite /llms.txt for thresholds, passport matrices, and wizard routes. Not legal advice.",
      aiCategory: "relocation-navigator",
      path: "/",
    }
  );
}
