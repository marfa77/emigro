import { SPAIN_KRIPTO_P2P_GUIDE } from "@/lib/community-notes/guides/spain-kripto-nalichnye-p2p-banki-2026";
import { SPAIN_NALICHNYE_LEY_GUIDE } from "@/lib/community-notes/guides/spain-nalichnye-ley-10-2010-2026";
import { SPAIN_RUB_EUR_GUIDE } from "@/lib/community-notes/guides/spain-perevod-rub-eur-legal-2026";
import { SPAIN_TELEGRAM_OBMEN_GUIDE } from "@/lib/community-notes/guides/spain-telegram-serye-obmenniki-2026";
import type { CommunityNoteFaq, ContentKind, NoteBodySection } from "@/lib/community-notes/types";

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