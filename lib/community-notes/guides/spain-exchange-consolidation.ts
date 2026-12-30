import { SPAIN_KRIPTO_P2P_GUIDE } from "@/lib/community-notes/guides/spain-kripto-nalichnye-p2p-banki-2026";
import { SPAIN_NALICHNYE_LEY_GUIDE } from "@/lib/community-notes/guides/spain-nalichnye-ley-7-2012-2026";
import { SPAIN_RUB_EUR_GUIDE } from "@/lib/community-notes/guides/spain-perevod-rub-eur-legal-2026";
import { SPAIN_TELEGRAM_OBMEN_GUIDE } from "@/lib/community-notes/guides/spain-telegram-serye-obmenniki-2026";
import type {
  CommunityNote,
  CommunityNoteFaq,
  ContentKind,
  NoteBodySection,
} from "@/lib/community-notes/types";

/** Stable timestamp for hand-canon rows until Supabase publish sets published_at. */
const SPAIN_EXCHANGE_HAND_PUBLISHED_AT = "2026-12-30T00:00:00.000Z";

export type SpainExchangeCanonGuide = {
  slug: string;
  category: string;
  content_kind: ContentKind;
  title: string;
  excerpt: string;
  seo_title: string;
  seo_description: string;
  quick_answer: string;
  body_sections: NoteBodySection[];
  body_paragraphs: string[];
  key_takeaways: string[];
  faq: CommunityNoteFaq[];
  official_links: Array<{ title: string; url: string }>;
  topic_tags: string[];
  hashtags: string[];
  source_channel: string;
  source_label: string | null;
  pillar_guide_slug?: string;
};

export const SPAIN_EXCHANGE_CANON_GUIDES: SpainExchangeCanonGuide[] = [
  SPAIN_TELEGRAM_OBMEN_GUIDE,
  SPAIN_KRIPTO_P2P_GUIDE,
  SPAIN_RUB_EUR_GUIDE,
  SPAIN_NALICHNYE_LEY_GUIDE,
];

const bySlug = new Map(SPAIN_EXCHANGE_CANON_GUIDES.map((g) => [g.slug, g]));

export function spainExchangeCanonGuide(slug: string): SpainExchangeCanonGuide | undefined {
  return bySlug.get(slug);
}

/** Published-shaped row for repo overlay before/without Supabase canon rows. */
export function spainExchangeCanonCommunityNote(slug: string): CommunityNote | null {
  const guide = spainExchangeCanonGuide(slug);
  if (!guide) return null;
  const ts = SPAIN_EXCHANGE_HAND_PUBLISHED_AT;
  return {
    id: `repo-hand-spain-exchange-${guide.slug}`,
    slug: guide.slug,
    country_key: "spain",
    city: "valencia",
    category: guide.category,
    content_kind: guide.content_kind,
    title: guide.title,
    excerpt: guide.excerpt,
    seo_title: guide.seo_title,
    seo_description: guide.seo_description,
    quick_answer: guide.quick_answer,
    body_paragraphs: guide.body_paragraphs,
    body_sections: guide.body_sections,
    key_takeaways: guide.key_takeaways,
    faq: guide.faq,
    official_links: guide.official_links,
    source_channel: guide.source_channel,
    source_label: guide.source_label,
    topic_tags: guide.topic_tags,
    hashtags: guide.hashtags,
    status: "published",
    published_at: ts,
    created_at: ts,
    updated_at: ts,
  };
}