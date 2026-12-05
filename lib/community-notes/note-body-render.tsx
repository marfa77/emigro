import Link from "next/link";
import type { ReactNode } from "react";
import { isGlossarySection } from "@/lib/community-notes/glossary";
import { DEFAULT_EXTERNAL_AD_REL } from "@/lib/partners/link";
import { classifyReferralUrl } from "@/lib/partners/referral-inline";
import { noteLinkLabel } from "@/lib/community-notes/note-link-labels";
import type { NoteBodySection } from "@/lib/community-notes/types";
import { publicSiteUrl } from "@/lib/site-url";
import {
  inferSectionKind,
  SECTION_KIND_LABELS,
  type SectionKind,
} from "@/lib/community-notes/official-vs-practice";

const INLINE_MARKDOWN_RE = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
const BARE_NOTE_PATH_RE =
  /(?:https?:\/\/)?(?:www\.)?portugal\.emigro\.online\/notes\/([\w-]+)|\/notes\/([\w-]+)/g;
const LINK_CLASS = "text-teal-700 underline hover:text-teal-900";

function notePathHref(slug: string): string {
  return `/notes/${slug}`;
}

function renderNotePathLink(slug: string, key: number): ReactNode {
  return (
    <Link key={key} href={notePathHref(slug)} className={LINK_CLASS}>
      {noteLinkLabel(slug)}
    </Link>
  );
}

function renderPlainTextWithNoteLinks(text: string, keyBase: number): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let linkIndex = 0;
  const re = new RegExp(BARE_NOTE_PATH_RE.source, "g");

  let match = re.exec(text);
  while (match) {
    const index = match.index;
    if (index > lastIndex) {
      nodes.push(text.slice(lastIndex, index));
    }
    const slug = match[1] ?? match[2];
    if (slug) {
      nodes.push(renderNotePathLink(slug, keyBase * 1000 + linkIndex));
      linkIndex += 1;
    }
    lastIndex = index + match[0].length;
    match = re.exec(text);
  }

  if (nodes.length === 0) return [text];
  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

function renderInlineSegment(part: string, key: number): ReactNode | ReactNode[] {
  if (part.startsWith("**") && part.endsWith("**")) {
    return (
      <strong key={key} className="font-semibold text-slate-900">
        {part.slice(2, -2)}
      </strong>
    );
  }

  const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
  if (linkMatch) {
    const [, label, href] = linkMatch;
    if (/^https?:\/\//i.test(href)) {
      const classified = classifyReferralUrl(href);
      return (
        <a
          key={key}
          href={href}
          target="_blank"
          rel={classified ? DEFAULT_EXTERNAL_AD_REL : "noopener noreferrer"}
          className={LINK_CLASS}
          {...(classified
            ? {
                "data-partner-referral": classified.provider,
                "data-partner-product": classified.product,
                "data-partner-campaign": classified.campaign,
              }
            : {})}
        >
          {label}
        </a>
      );
    }
    // Notes render on satellite hosts; /ru|es|fr|en/… belong to www. Link there directly
    // instead of bouncing every CTA click through a host-level 301.
    if (/^\/(ru|es|fr|en)(\/|\?|$)/.test(href)) {
      return (
        <a key={key} href={`${publicSiteUrl()}${href}`} className={LINK_CLASS}>
          {label}
        </a>
      );
    }
    if (href.startsWith("#")) {
      return (
        <a key={key} href={href} className={LINK_CLASS}>
          {label}
        </a>
      );
    }
    if (href.startsWith("/")) {
      return (
        <Link key={key} href={href} className={LINK_CLASS}>
          {label}
        </Link>
      );
    }
  }

  return renderPlainTextWithNoteLinks(part, key);
}

/** Render **bold**, [text](url), and bare /notes/{slug} paths in note body fields. */
export function parseInlineMarkdown(text: string): ReactNode[] {
  const parts = text.split(INLINE_MARKDOWN_RE);
  const nodes: ReactNode[] = [];
  for (let i = 0; i < parts.length; i++) {
    const rendered = renderInlineSegment(parts[i], i);
    if (Array.isArray(rendered)) nodes.push(...rendered);
    else nodes.push(rendered);
  }
  return nodes;
}

/** @deprecated Prefer parseInlineMarkdown — kept for call sites that only need bold+links. */
export function parseInlineBold(text: string): ReactNode[] {
  return parseInlineMarkdown(text);
}

const WEEKLY_DETAIL_RE = /^Недел[яи]\s+\d/i;

/** Drop redundant «Неделя 1/2/3» sections when a weekly checklist with bullets exists. */
export function optimizeBodySections(sections: NoteBodySection[]): NoteBodySection[] {
  const hasWeeklyChecklist = sections.some(
    (s) => /чеклист|по неделям/i.test(s.heading) && (s.bullets?.length ?? 0) >= 3
  );
  const trimmed = hasWeeklyChecklist ? sections.filter((s) => !WEEKLY_DETAIL_RE.test(s.heading)) : sections;
  return reorderSectionsForReading(trimmed);
}

/** Glossary at the end so the guide starts with actionable content. */
export function reorderSectionsForReading(sections: NoteBodySection[]): NoteBodySection[] {
  const glossary = sections.filter(isGlossarySection);
  const rest = sections.filter((section) => !isGlossarySection(section));
  if (glossary.length === 0) return sections;
  return [...rest, ...glossary];
}

const COLLAPSE_BULLET_THRESHOLD = 5;

/** Ranking / ordered shortlists must stay visible — that's the deliverable of the guide. */
export function isRankingSection(section: NoteBodySection): boolean {
  return /рейтинг|ранжир|от сильн|от лучш|по убыван/i.test(section.heading);
}

/** Whether the section uses progressive disclosure (details/summary). */
export function sectionShouldCollapse(section: NoteBodySection): boolean {
  if (isGlossarySection(section)) return true;
  if (isChecklistSection(section)) return false;
  if (isRankingSection(section)) return false;
  return (section.bullets?.length ?? 0) >= COLLAPSE_BULLET_THRESHOLD;
}

/** Progressive disclosure: long sections collapse; glossary always collapsed. */
export function sectionStartsCollapsed(
  section: NoteBodySection,
  indexAmongContent: number
): boolean {
  if (isGlossarySection(section)) return true;
  if (isChecklistSection(section)) return false;
  if (isRankingSection(section)) return false;
  const bullets = section.bullets?.length ?? 0;
  // Keep the main process visible. Collapse only later reference material so
  // readers do not have to open several accordions just to follow the steps.
  if (bullets >= COLLAPSE_BULLET_THRESHOLD) return indexAmongContent >= 5;
  return indexAmongContent >= 6;
}

export function isChecklistSection(section: NoteBodySection): boolean {
  if (section.section_kind === "glossary") return false;
  return (section.bullets?.length ?? 0) >= 3 && /чеклист|недел|шаг/i.test(section.heading);
}

export function sectionSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-zа-я0-9]+/gi, "-")
    .slice(0, 48);
}

const TAKEAWAY_PREFIX = /^(Официально|На практике|Расхождение|В чате):\s*/i;

export function parseTakeawayPrefix(text: string): { label: string | null; body: string } {
  const match = text.trim().match(TAKEAWAY_PREFIX);
  if (!match) return { label: null, body: text };
  return { label: match[1], body: text.replace(TAKEAWAY_PREFIX, "").trim() };
}

const SECTION_SURFACE: Record<
  SectionKind,
  { wrap: string; badge: string; badgeClass: string }
> = {
  official: {
    wrap: "rounded-xl border border-slate-200/90 bg-white p-5 sm:p-6 border-l-[3px] border-l-slate-300",
    badge: SECTION_KIND_LABELS.official,
    badgeClass: "bg-slate-100 text-slate-600 ring-1 ring-slate-200/80",
  },
  practice: {
    wrap: "rounded-xl border border-teal-100/90 bg-teal-50/30 p-5 sm:p-6 border-l-[3px] border-l-teal-500",
    badge: SECTION_KIND_LABELS.practice,
    badgeClass: "bg-teal-100 text-teal-800 ring-1 ring-teal-200/80",
  },
  gap: {
    wrap: "rounded-xl border border-amber-200/90 bg-amber-50/40 p-5 sm:p-6 border-l-[3px] border-l-amber-400",
    badge: SECTION_KIND_LABELS.gap,
    badgeClass: "bg-amber-100 text-amber-900 ring-1 ring-amber-200/80",
  },
  glossary: {
    wrap: "rounded-xl border border-indigo-100/90 bg-indigo-50/20 p-5 sm:p-6",
    badge: SECTION_KIND_LABELS.glossary,
    badgeClass: "bg-indigo-100 text-indigo-800 ring-1 ring-indigo-200/80",
  },
  action_guide: {
    wrap: "rounded-xl border border-emerald-100/90 bg-emerald-50/30 p-5 sm:p-6 border-l-[3px] border-l-emerald-500",
    badge: SECTION_KIND_LABELS.action_guide,
    badgeClass: "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200/80",
  },
};

export function resolveSectionSurface(section: NoteBodySection) {
  const kind = inferSectionKind(section);
  if (!kind) return null;
  return SECTION_SURFACE[kind];
}
