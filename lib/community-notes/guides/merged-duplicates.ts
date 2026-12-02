import type { CommunityNoteFaq, CommunityNoteLink, NoteBodySection } from "@/lib/community-notes/types";
import merged from "./merged-duplicates-2026-12.json";

/**
 * Donor text merged into canonical notes (week-3 merge, Dec 2026). Written by
 * `npm run portugal:merge-duplicates-2026-12 -- --write`. Hand-guide canons
 * spread these, so republishing a TS guide does not drop the merged sections.
 */
type MergedBlock = { from: string[]; sections: NoteBodySection[]; faq: CommunityNoteFaq[]; official_links: CommunityNoteLink[] };

const BLOCKS = merged as unknown as Record<string, MergedBlock>;

export function mergedDuplicateSections(slug: string): NoteBodySection[] {
  return BLOCKS[slug]?.sections ?? [];
}

export function mergedDuplicateFaq(slug: string): CommunityNoteFaq[] {
  return BLOCKS[slug]?.faq ?? [];
}

export function mergedDuplicateLinks(slug: string): CommunityNoteLink[] {
  return BLOCKS[slug]?.official_links ?? [];
}

/** Official links of a TS canon plus merged donor links, first URL wins. */
export function withMergedDuplicateLinks(slug: string, links: CommunityNoteLink[]): CommunityNoteLink[] {
  const seen = new Set<string>();
  return [...links, ...mergedDuplicateLinks(slug)].filter((l) => !seen.has(l.url) && Boolean(seen.add(l.url)));
}
