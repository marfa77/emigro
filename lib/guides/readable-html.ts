import type { GuideLocale } from "@/lib/locale";

/** Presentation helpers for guide HTML. They never drop text: only markup and emphasis change. */

export type GuideTocItem = { id: string; text: string };

const plain = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

export function headingId(text: string, used: Set<string>): string {
  const base =
    plain(text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"))
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60)
      .replace(/-+$/, "") || "section";
  let id = base;
  for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
  used.add(id);
  return id;
}

export function extractGuideToc(bodyHtml: string): GuideTocItem[] {
  return Array.from(bodyHtml.matchAll(/<h2 id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g), (m) => ({ id: m[1], text: plain(m[2]) })).filter(
    (item) => item.text
  );
}

/** «> **Nota Emigro (fact-check, 15.12.2026).** …». Undated notes are advice for the reader and stay open. */
export function isFactcheckNote(quoteText: string): boolean {
  return /^\*\*(?:Nota|Note)\s[^*(]*\([^)]*\d{4}[^)]*\)/.test(quoteText);
}

/** «## Nota Emigro (fact-check août 2026)»: the same service note written as a whole section. */
export function isFactcheckHeading(heading: string): boolean {
  return /^(?:Nota|Note) Emigro\s*\([^)]*fact-check[^)]*\)/i.test(heading);
}

/** «*text*» → italics. Footnote marks such as «permit*» have no opening pair and stay as they are. */
export function italics(html: string): string {
  return html.replace(/(^|[\s(«>])\*([^*\s](?:[^*]*[^*\s])?)\*(?=$|[\s).,:;!?»<])/g, "$1<em>$2</em>");
}

export function factcheckSummary(quoteText: string, locale: GuideLocale): string {
  const date = /^\*\*[^*(]*\((?:[^),]*,\s*)?([^)]*\d{4}[^)]*)\)/.exec(quoteText)?.[1]?.replace(/^fact-check\s*/i, "").trim();
  if (locale === "es") return `Datos verificados${date ? `: ${date}` : ""}. Qué comprobamos`;
  if (locale === "fr") return `Données vérifiées${date ? ` : ${date}` : ""}. Ce que nous avons contrôlé`;
  if (locale === "en") return `Facts checked${date ? ` (${date})` : ""}. What we verified`;
  return `Факты проверены${date ? `: ${date}` : ""}. Что сверили и исправили`;
}

/** Keeps at most two highlights per block: a leading label and the first one with a number. */
export function thinBold(html: string): string {
  const strongs = Array.from(html.matchAll(/<strong>([\s\S]*?)<\/strong>/g));
  if (strongs.length <= 2) return html;
  const keep = new Set<number>();
  if (plain(html.slice(0, strongs[0].index)) === "") keep.add(0);
  const withNumber = strongs.findIndex((m, i) => !keep.has(i) && /\d/.test(m[1]));
  keep.add(withNumber >= 0 ? withNumber : keep.has(0) ? 1 : 0);
  let i = -1;
  return html.replace(/<strong>([\s\S]*?)<\/strong>/g, (all, inner: string) => (keep.has(++i) ? all : inner));
}

export function withoutBold(html: string): string {
  return html.replace(/<\/?strong>/g, "");
}

export function splitTableRow(row: string): string[] {
  return row.replace(/^\|/, "").replace(/\|\s*$/, "").split("|").map((c) => c.trim());
}

export const escapeAttr = (s: string) => plain(s).replace(/&(?!\w+;|#)/g, "&amp;").replace(/"/g, "&quot;");
