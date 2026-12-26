import fs from "fs";
import path from "path";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { CACHE_REVALIDATE, CACHE_TAGS } from "@/lib/cache/tags";
import { getGuideCoverPath, resolveGuideCoverPath, resolveGuideOgImagePath } from "@/lib/guides/covers";
import { specificGuideTopicKeys } from "@/lib/guides/guide-display";
import { guidePath } from "@/lib/guides/paths";
import { getFactcheckCadence, getGuideReviewTier, type FactcheckCadence, type GuideReviewTier } from "@/lib/guides/review-tiers";

export type { FactcheckCadence, GuideReviewTier } from "@/lib/guides/review-tiers";
export type { GuideOfficialSource, GuideFrontmatter, GuideArticle } from "@/lib/guides/types";
export { guidePath };

import type { GuideOfficialSource, GuideFrontmatter, GuideArticle } from "@/lib/guides/types";
import type { GuideLocale } from "@/lib/locale";
import { inlineMarkdown } from "@/lib/markdown/inline";
import {
  escapeAttr,
  factcheckSummary,
  headingId,
  isFactcheckHeading,
  isFactcheckNote,
  italics,
  splitTableRow,
  thinBold,
  withoutBold,
} from "@/lib/guides/readable-html";

function guidesDir(locale: GuideLocale = "ru"): string {
  return path.join(process.cwd(), "content/guides", locale);
}

function parseFrontmatter(raw: string): { meta: Record<string, string | string[]>; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { meta: {}, body: raw };

  const meta: Record<string, string | string[]> = {};
  const lines = match[1].split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s/.test(line)) continue;
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    if (!key) continue;
    let value = line.slice(idx + 1).trim();
    if (value === "|" || value === "|-" || value === ">" || value === ">-") {
      const block: string[] = [];
      while (i + 1 < lines.length) {
        const next = lines[i + 1];
        if (next.trim() === "") {
          i += 1;
          block.push("");
          continue;
        }
        if (!/^(?:  |\t)/.test(next)) break;
        i += 1;
        block.push(next.replace(/^  /, "").replace(/^\t/, ""));
      }
      meta[key] = block.join("\n").replace(/^\n+/, "").replace(/\s+$/, "");
      continue;
    }
    if (value.startsWith("[") && value.endsWith("]")) {
      meta[key] = value
        .slice(1, -1)
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
      continue;
    }
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    meta[key] = value;
  }

  return { meta, body: match[2] };
}

function parseOfficialSources(frontmatterBlock: string): GuideOfficialSource[] {
  const sources: GuideOfficialSource[] = [];
  let inBlock = false;
  let pendingUrl: string | null = null;

  for (const line of frontmatterBlock.split("\n")) {
    if (/^official_sources:\s*$/.test(line)) {
      inBlock = true;
      continue;
    }
    if (!inBlock) continue;

    const urlMatch = line.match(/^\s*-\s*url:\s*(.+)\s*$/);
    if (urlMatch) {
      if (pendingUrl) sources.push({ url: pendingUrl, label: pendingUrl });
      pendingUrl = urlMatch[1].trim();
      continue;
    }

    const labelMatch = line.match(/^\s*label:\s*(.+)\s*$/);
    if (labelMatch && pendingUrl) {
      let label = labelMatch[1].trim();
      if (label.startsWith('"') && label.endsWith('"')) label = label.slice(1, -1);
      sources.push({ url: pendingUrl, label });
      pendingUrl = null;
      continue;
    }

    if (/^[a-zA-Z0-9_]+:/.test(line) && !line.startsWith(" ")) break;
  }

  if (pendingUrl) sources.push({ url: pendingUrl, label: pendingUrl });
  return sources;
}

function resolveCoverPath(meta: Record<string, string | string[]>, slug: string): string {
  const coverImage = meta.cover_image ? String(meta.cover_image) : undefined;
  const corridorSlugs = Array.isArray(meta.corridor_slugs) ? meta.corridor_slugs.map(String) : undefined;
  const topicKeys = Array.isArray(meta.topic_keys) ? meta.topic_keys.map(String) : undefined;
  const primaryIntent = meta.primary_intent ? String(meta.primary_intent) : undefined;
  return getGuideCoverPath(slug, { coverImage, corridorSlugs, topicKeys, primaryIntent });
}

function mapFrontmatter(
  meta: Record<string, string | string[]>,
  slug: string,
  officialSources: GuideOfficialSource[]
): GuideFrontmatter {
  const resolvedSlug = String(meta.slug ?? slug);
  const cover_path = resolveGuideCoverPath(resolvedSlug, resolveCoverPath(meta, resolvedSlug));
  const review_tier = getGuideReviewTier(resolvedSlug, meta.review_tier ? String(meta.review_tier) : undefined);
  const factcheck_cadence = getFactcheckCadence(resolvedSlug, review_tier);
  return {
    slug: resolvedSlug,
    title: String(meta.title ?? slug),
    seo_title: meta.seo_title ? String(meta.seo_title) : undefined,
    seo_description: meta.seo_description ? String(meta.seo_description) : undefined,
    excerpt: meta.excerpt ? String(meta.excerpt) : undefined,
    quick_answer: meta.quick_answer ? String(meta.quick_answer) : undefined,
    cta_primary: meta.cta_primary ? String(meta.cta_primary) : undefined,
    cta_secondary: meta.cta_secondary ? String(meta.cta_secondary) : undefined,
    estimated_minutes: meta.estimated_minutes ? Number(meta.estimated_minutes) : undefined,
    date_published: meta.date_published ? String(meta.date_published) : undefined,
    date_modified: meta.date_modified ? String(meta.date_modified) : undefined,
    tags: Array.isArray(meta.tags) ? meta.tags.map(String) : undefined,
    topic_keys: Array.isArray(meta.topic_keys) ? meta.topic_keys.map(String) : undefined,
    corridor_slugs: Array.isArray(meta.corridor_slugs) ? meta.corridor_slugs.map(String) : undefined,
    primary_intent: meta.primary_intent ? String(meta.primary_intent) : undefined,
    cover_image: meta.cover_image ? String(meta.cover_image) : undefined,
    official_sources: officialSources.length > 0 ? officialSources : undefined,
    review_tier,
    factcheck_cadence,
    cover_path,
    og_image_path: resolveGuideOgImagePath(resolvedSlug, cover_path),
  };
}

function markdownToHtml(markdown: string, locale: GuideLocale = "ru"): string {
  const lines = markdown.split("\n");
  const html: string[] = [];
  let inList = false;
  let inOrderedList = false;
  let inTable = false;
  let tableRowIndex = 0;
  let tableHead: string[] = [];
  const headingIds = new Set<string>();
  let inPhotoGrid = false;
  let inGuideMap = false;
  let inLiteraryThumbs = false;

  const closePhotoGrid = () => {
    if (inPhotoGrid) {
      html.push("</div>");
      inPhotoGrid = false;
    }
  };

  const closeLiteraryThumbs = () => {
    if (inLiteraryThumbs) {
      html.push("</div>");
      inLiteraryThumbs = false;
    }
  };

  const closeList = () => {
    if (inList) {
      html.push("</ul>");
      inList = false;
    }
    if (inOrderedList) {
      html.push("</ol>");
      inOrderedList = false;
    }
  };

  const closeTable = () => {
    if (inTable) {
      if (tableRowIndex > 1) html.push("</tbody>");
      html.push("</table>");
      html.push("</div></div>");
      inTable = false;
      tableRowIndex = 0;
    }
  };

  let inFactcheckSection = false;
  const closeFactcheckSection = () => {
    if (inFactcheckSection) html.push("</div></details>");
    inFactcheckSection = false;
  };

  let inBlockquote = false;
  let blockquoteEnd = "</aside>";
  const closeBlockquote = () => {
    if (inBlockquote) {
      closeTable();
      html.push(blockquoteEnd);
      inBlockquote = false;
    }
  };

  const emitTableRow = (rowLine: string, wrapperClass = "not-prose my-7 overflow-hidden rounded-2xl border border-slate-200 bg-white") => {
    const cells = splitTableRow(rowLine);
    if (cells.every((c) => /^:?-+:?$/.test(c))) return;
    if (!inTable) {
      tableHead = cells;
      const cards = cells.length >= 4 ? " guide-cards" : "";
      html.push(
        `<div class="${wrapperClass}${cards}"><div class="overflow-x-auto"><table class="min-w-full border-separate border-spacing-0 text-sm">`,
      );
      inTable = true;
    }
    const isHeader = tableRowIndex === 0;
    if (isHeader) html.push("<thead>");
    if (tableRowIndex === 1) html.push("<tbody>");
    html.push(
      `<tr class="${isHeader ? "bg-slate-100" : tableRowIndex % 2 === 0 ? "bg-slate-50/70" : "bg-white"}">${cells
        .map((c, cellIndex) => {
          const tag = isHeader ? "th" : "td";
          const align = cellIndex === 0 ? "font-semibold text-slate-900" : "text-slate-700";
          const base = isHeader
            ? "px-4 py-3 text-left align-bottom font-semibold text-slate-900"
            : `border-t border-slate-100 px-4 py-3 align-top leading-relaxed ${align}`;
          const label =
            !isHeader && cellIndex > 0 && tableHead[cellIndex]
              ? ` data-label="${escapeAttr(inlineMarkdown(tableHead[cellIndex]))}"`
              : "";
          return `<${tag} class="${base}"${label}>${withoutBold(inlineMarkdown(c))}</${tag}>`;
        })
        .join("")}</tr>`,
    );
    if (isHeader) html.push("</thead>");
    tableRowIndex++;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      closeList();
      closeTable();
      closeBlockquote();
      continue;
    }

    if (trimmed === "---") {
      closeList();
      closeTable();
      closeBlockquote();
      html.push('<div class="my-10 h-px w-full bg-gradient-to-r from-transparent via-corridor-200 to-transparent"></div>');
      continue;
    }

    if (trimmed.startsWith(">")) {
      closeList();
      closeTable();
      const quoteText = trimmed.replace(/^>\s?/, "");
      if (!inBlockquote && isFactcheckNote(quoteText)) {
        html.push(
          `<details class="guide-factcheck not-prose mt-6 rounded-xl border border-slate-200 bg-slate-50 text-sm leading-relaxed text-slate-700"><summary class="cursor-pointer px-4 py-3 font-medium text-slate-700">${factcheckSummary(quoteText, locale)}</summary><div class="space-y-2 px-4 pb-4">`
        );
        blockquoteEnd = "</div></details>";
        inBlockquote = true;
      } else if (!inBlockquote) {
        blockquoteEnd = "</aside>";
        html.push(
          '<aside class="mt-6 space-y-2 rounded-2xl border border-amber-200 bg-amber-50/70 px-5 py-4 text-sm leading-relaxed text-slate-800">'
        );
        inBlockquote = true;
      }
      if (quoteText.startsWith("|")) {
        emitTableRow(quoteText, "not-prose my-4 overflow-hidden rounded-xl border border-amber-200/80 bg-white");
      } else if (quoteText) {
        html.push(`<p>${inlineMarkdown(quoteText)}</p>`);
      }
      continue;
    }

    closeBlockquote();

    if (trimmed === ":::photo-grid") {
      closeList();
      closeTable();
      closePhotoGrid();
      closeLiteraryThumbs();
      inGuideMap = false;
      html.push('<div class="guide-photo-grid not-prose">');
      inPhotoGrid = true;
      continue;
    }
    if (trimmed === ":::" || trimmed === ":::end") {
      closePhotoGrid();
      inGuideMap = false;
      continue;
    }
    if (trimmed === ":::guide-map") {
      closeList();
      closeTable();
      closePhotoGrid();
      closeLiteraryThumbs();
      inGuideMap = true;
      continue;
    }

    const literaryImg = trimmed.match(/^<img\s+src="([^"]+)"\s+alt="([^"]*)"(?:\s+width="[^"]*")?\s*\/?>$/i);
    if (literaryImg) {
      closeList();
      closeTable();
      closeBlockquote();
      closePhotoGrid();
      inGuideMap = false;
      if (!inLiteraryThumbs) {
        html.push('<div class="guide-literary-thumbs not-prose">');
        inLiteraryThumbs = true;
      }
      const rawSrc = literaryImg[1];
      const publicSrc =
        rawSrc.startsWith("/") || /^https?:\/\//i.test(rawSrc)
          ? rawSrc
          : `/images/community-notes/inline/griby-severa-portugalii/${rawSrc}`;
      html.push(
        `<img src="${escapeAttr(publicSrc)}" alt="${escapeAttr(literaryImg[2])}" width="320" height="180" class="guide-literary-thumb" loading="lazy" decoding="async" />`,
      );
      continue;
    }

    const mdImage = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (mdImage) {
      closeList();
      closeTable();
      closeBlockquote();
      const alt = escapeAttr(mdImage[1]);
      const src = escapeAttr(mdImage[2]);
      if (inPhotoGrid) {
        html.push(
          `<img src="${src}" alt="${alt}" width="400" height="180" class="h-[180px] w-full rounded-lg object-cover" loading="lazy" decoding="async" />`,
        );
        continue;
      }
      if (inGuideMap) {
        inGuideMap = false;
        html.push(
          `<img src="${src}" alt="${alt}" width="1200" height="800" class="guide-points-map not-prose my-4 h-auto w-full" loading="lazy" decoding="async" />`,
        );
        continue;
      }
      let captionHtml = "";
      const maybeCaption = lines[i + 1]?.trim();
      if (maybeCaption && /^\*[^*]+\*$/.test(maybeCaption)) {
        captionHtml = `<figcaption class="border-t border-slate-200 bg-white px-4 py-3 text-sm leading-relaxed text-slate-600">${italics(inlineMarkdown(maybeCaption))}</figcaption>`;
        i += 1;
      }
      html.push(
        `<figure class="not-prose my-8 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">` +
          `<img src="${src}" alt="${alt}" width="1200" height="901" class="h-auto w-full object-cover" loading="lazy" decoding="async" />` +
          captionHtml +
          `</figure>`,
      );
      continue;
    }

    const faqQuestion = trimmed.match(/^\*\*([^*]+)\*\*$/);
    if (faqQuestion) {
      closeList();
      closeTable();
      const nextLine = lines[i + 1]?.trim();
      if (nextLine && !nextLine.startsWith("#") && !nextLine.startsWith("|") && !nextLine.startsWith("- ")) {
        html.push(
          `<section class="mt-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-5 shadow-sm"><h3 class="text-base font-semibold text-slate-950">${inlineMarkdown(faqQuestion[1])}</h3><p class="mt-2 text-slate-700 leading-relaxed">${thinBold(italics(inlineMarkdown(nextLine)))}</p></section>`
        );
        i++;
        continue;
      }
    }

    if (trimmed.startsWith("## ")) {
      closeList();
      closeTable();
      closePhotoGrid();
      closeLiteraryThumbs();
      inGuideMap = false;
      closeFactcheckSection();
      const heading = trimmed.slice(3);
      if (isFactcheckHeading(heading)) {
        html.push(
          `<details class="guide-factcheck mt-6 rounded-xl border border-slate-200 bg-slate-50 text-base"><summary class="cursor-pointer px-4 py-3 text-sm font-medium text-slate-700">${factcheckSummary(`**${heading}**`, locale)}</summary><div class="px-4 pb-4">`
        );
        inFactcheckSection = true;
        continue;
      }
      html.push(`<h2 id="${headingId(trimmed.slice(3), headingIds)}" class="mt-12 scroll-mt-24 text-2xl font-bold tracking-tight text-slate-950">${inlineMarkdown(trimmed.slice(3))}</h2>`);
      continue;
    }

    if (trimmed.startsWith("### ")) {
      closeList();
      closeTable();
      html.push(`<h3 class="mt-8 text-xl font-semibold text-slate-900">${inlineMarkdown(trimmed.slice(4))}</h3>`);
      continue;
    }

    if (trimmed.startsWith("#### ")) {
      closeList();
      closeTable();
      html.push(`<h4 class="mt-6 text-lg font-semibold text-slate-900">${inlineMarkdown(trimmed.slice(5))}</h4>`);
      continue;
    }

    if (trimmed.startsWith("|")) {
      closeList();
      emitTableRow(trimmed);
      continue;
    }

    if (trimmed.startsWith("- ")) {
      closeTable();
      if (inOrderedList) closeList();
      if (!inList) {
        html.push('<ul class="mt-4 space-y-3 text-slate-700">');
        inList = true;
      }
      html.push(`<li class="flex gap-3 leading-relaxed"><span class="mt-2 h-2 w-2 flex-none rounded-full bg-corridor-500"></span><span>${thinBold(italics(inlineMarkdown(trimmed.slice(2))))}</span></li>`);
      continue;
    }

    const orderedItem = trimmed.match(/^\d+\.\s+(.*)$/);
    if (orderedItem) {
      closeTable();
      if (inList) closeList();
      if (!inOrderedList) {
        html.push('<ol class="mt-4 list-decimal space-y-3 pl-6 text-slate-700 marker:font-bold marker:text-corridor-600">');
        inOrderedList = true;
      }
      html.push(`<li class="pl-1 leading-relaxed">${thinBold(italics(inlineMarkdown(orderedItem[1])))}</li>`);
      continue;
    }

    closeList();
    closeTable();
    closeLiteraryThumbs();
    html.push(`<p class="mt-5 text-slate-700 leading-8">${thinBold(italics(inlineMarkdown(trimmed)))}</p>`);
  }

  closeList();
  closeTable();
  closeBlockquote();
  closePhotoGrid();
  closeLiteraryThumbs();
  closeFactcheckSection();
  return html.join("\n");
}

export function listGuides(locale: GuideLocale = "ru"): GuideFrontmatter[] {
  const dir = guidesDir(locale);
  if (!fs.existsSync(dir)) return [];
  const collatorLocale = locale === "es" ? "es" : locale === "fr" ? "fr" : locale === "en" ? "en" : "ru";
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((file) => {
      const raw = fs.readFileSync(path.join(dir, file), "utf8");
      const { meta } = parseFrontmatter(raw);
      const frontmatterBlock = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
      return mapFrontmatter(meta, file.replace(/\.md$/, ""), parseOfficialSources(frontmatterBlock));
    })
    .sort((a, b) => a.title.localeCompare(b.title, collatorLocale));
}

const SOURCES_HEADING_RE =
  /^##\s+(?:официальные\s+)?источники|^##\s+fuentes(?:\s+oficiales)?|^##\s+sources(?:\s+officielles)?(?:\s+officiels)?|^##\s+official\s+sources/i;

function normalizeSourceUrl(url: string): string {
  return url.trim().replace(/^http:\/\//i, "https://").replace("://www.", "://").split("#")[0].replace(/\/+$/, "").toLowerCase();
}

/**
 * One sources list per guide: a body «Источники» section of links moves into <GuideOfficialSources>, with its notes.
 * Lines without a single link of their own (laws, citations) are kept as text notes under the list.
 */
function mergeSourcesSection(
  body: string,
  sources: GuideOfficialSource[]
): { body: string; sources: GuideOfficialSource[]; notes: string[] } {
  const unchanged = { body, sources, notes: [] };
  if (sources.length === 0) return unchanged;
  const lines = body.split("\n");
  const start = lines.findIndex((l) => SOURCES_HEADING_RE.test(l.trim()) && l.trim().split(/\s+/).length <= 4);
  if (start === -1) return unchanged;
  let end = lines.findIndex((l, i) => i > start && /^##\s/.test(l.trim()));
  if (end === -1) end = lines.length;
  const content = lines.slice(start + 1, end).map((l) => l.trim()).filter((l) => l && l !== "---");
  if (content.length === 0 || content.some((l) => /^[#|>]/.test(l))) return unchanged;
  const known = new Set(sources.map((source) => normalizeSourceUrl(source.url)));
  const notes: string[] = [];
  const merged = sources.map((source) => ({ ...source }));
  // «- [a](…) · [b](…)» is two sources on one line.
  const entries = content.flatMap((l) => (/\) · \[/.test(l) ? l.replace(/^[-*]\s+/, "").split(" · ").map((part) => `- ${part}`) : [l]));
  for (const line of entries) {
    // «- Name: **[label](url)** — note»: one link, the words around it are kept as label and note.
    const item = /^(?:[-*]|\d+\.)\s+([^[\]]*?)(?:\*\*)?\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)(?:\*\*)?(.*)$/.exec(line);
    if (!item || /\]\(/.test(item[4])) {
      const urls = Array.from(line.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g), (m) => normalizeSourceUrl(m[1]));
      if (urls.length > 0 && urls.every((url) => known.has(url))) continue;
      notes.push(italics(inlineMarkdown(line.replace(/^(?:[-*]|\d+\.)\s+/, ""))));
      continue;
    }
    const note = item[4].replace(/\*\*/g, "").replace(/^[\s—–:.;,-]+/, "").trim() || undefined;
    const name = item[1].replace(/\*\*/g, "").trim();
    const label = `${name}${name ? " " : ""}${item[2].replace(/\*\*/g, "")}`;
    const existing = merged.find((source) => normalizeSourceUrl(source.url) === normalizeSourceUrl(item[3]));
    if (existing) existing.note ??= note;
    else merged.push({ url: item[3], label, note });
  }
  return { body: [...lines.slice(0, start), ...lines.slice(end)].join("\n"), sources: merged, notes };
}

/** Public path for a guide slug in the locale where its file exists (ru, then es, then fr). */
export function resolveGuidePath(slug: string): string | undefined {
  const locale = (["ru", "es", "fr", "en"] as const).find((candidate) =>
    fs.existsSync(path.join(guidesDir(candidate), `${slug}.md`)),
  );
  return locale ? guidePath(slug, locale) : undefined;
}

export function loadGuideUncached(slug: string, locale: GuideLocale = "ru"): GuideArticle | null {
  const filePath = path.join(guidesDir(locale), `${slug}.md`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, "utf8");
  const { meta, body } = parseFrontmatter(raw);
  const frontmatterBlock = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  const { body: articleBody, sources: officialSources, notes } = mergeSourcesSection(body, parseOfficialSources(frontmatterBlock));

  return {
    ...mapFrontmatter(meta, slug, officialSources),
    bodyHtml: markdownToHtml(articleBody, locale),
    source_notes: notes.length > 0 ? notes : undefined,
  };
}

/** Per-request dedupe between generateMetadata and page render. Skips React cache in CLI/scripts. */
let _loadGuideFn: typeof loadGuideUncached | null = null;

function resolveLoadGuide(): typeof loadGuideUncached {
  if (_loadGuideFn) return _loadGuideFn;
  if (process.env.NEXT_RUNTIME) {
    _loadGuideFn = cache(loadGuideUncached) as typeof loadGuideUncached;
  } else {
    _loadGuideFn = loadGuideUncached;
  }
  return _loadGuideFn;
}

export function loadGuide(slug: string, locale: GuideLocale = "ru"): GuideArticle | null {
  return resolveLoadGuide()(slug, locale);
}

export async function getGuidesIndex(locale: GuideLocale = "ru"): Promise<GuideFrontmatter[]> {
  return unstable_cache(async () => listGuides(locale), [`guides-index-${locale}`], {
    revalidate: CACHE_REVALIDATE.guides,
    tags: [CACHE_TAGS.guides],
  })();
}

/** Stable order for equally related guides, different on each page: otherwise the alphabet picks the same few. */
function pairHash(from: string, to: string): number {
  let hash = 2166136261;
  for (const char of `${from}>${to}`) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
}

export function getRelatedGuides(
  currentSlug: string,
  corridorSlugs?: string[],
  topicKeys?: string[],
  limit = 4,
  allGuides?: GuideFrontmatter[],
  locale: GuideLocale = "ru",
): GuideFrontmatter[] {
  const corridors = new Set(corridorSlugs ?? []);
  const topics = specificGuideTopicKeys(topicKeys);
  if (corridors.size === 0 && topics.size === 0) return [];

  return (allGuides ?? listGuides(locale))
    .filter((guide) => guide.slug !== currentSlug)
    .map((guide) => {
      let score = 0;
      if (guide.corridor_slugs?.some((c) => corridors.has(c))) score += 2;
      for (const key of Array.from(specificGuideTopicKeys(guide.topic_keys))) {
        if (topics.has(key)) score += 1;
      }
      // Overviews that cover many countries match everyone: a guide about the same one or two ranks first.
      const breadth = (guide.corridor_slugs?.length ?? 0) + specificGuideTopicKeys(guide.topic_keys).size;
      return { guide, score: score / Math.sqrt(Math.max(1, breadth)) };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || pairHash(currentSlug, a.guide.slug) - pairHash(currentSlug, b.guide.slug))
    .slice(0, limit)
    .map(({ guide }) => guide);
}
