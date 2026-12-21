import type { CommunityNoteFaq, CommunityNoteLink, NoteBodySection } from "@/lib/community-notes/types";
import { wwwGuideUrl } from "@/lib/porto-consolidation/constants";

export type RescuedGuideDraft = {
  slug: string;
  title: string;
  seo_title: string;
  seo_description: string;
  excerpt: string;
  quick_answer: string;
  body_sections: NoteBodySection[];
  faq?: CommunityNoteFaq[];
  official_links?: CommunityNoteLink[];
  review_tier?: "volatile" | "evergreen";
  topic_keys?: string[];
  tags?: string[];
  cta_primary?: string;
  cta_secondary?: string;
};

const NOTE_TO_WWW_GUIDE: Record<string, string> = {
  "pervyj-mesyac-portugaliya-checklist": "pervye-30-dnej-v-portugalii-2026",
  "aima-agora-zapis-2026": "prodlenie-vnzh-portugaliya-aima-2026",
  "prodlenie-vnzh-portugaliya-aima-2026": "prodlenie-vnzh-portugaliya-aima-2026",
  "zamena-zagranpasporta-portugaliya-2026": "zapis-v-konsulstvo-portugaliya-2026",
  "meditsina-norte-sns-chastnaya-stomatologiya-2026": "sns-utente-family-doctor-portugal",
  "aima-residence-card-sent-abroad-2026": "polet-bez-karty-vnzh-aima-portugalia",
};

/** Rewrite satellite note links to www guides / corridor. */
export function rewriteGuideLinks(text: string): string {
  let out = text;
  const guidesBase = `${wwwGuideUrl("x").replace(/\/x$/, "")}`;
  out = out.replaceAll("https://porto.emigro.online/notes/", `${guidesBase}/`);
  out = out.replaceAll("https://portugal.emigro.online/notes/", `${guidesBase}/`);
  out = out.replace(/\]\(\/notes\/([a-z0-9-]+)\)/gi, (_, slug: string) => {
    const target = NOTE_TO_WWW_GUIDE[slug] ?? slug;
    return `](${wwwGuideUrl(target)})`;
  });
  out = out.replaceAll("](https://porto.emigro.online/)", "](https://www.emigro.online/ru/portugal)");
  return out;
}

function sanitizePersonalVoice(text: string): string {
  return text
    .replace(/\bв кафе в Cedofeita\b/gi, "на практике")
    .replace(/\bPavel\b/gi, "")
    .replace(/\bПавел\b/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function yamlString(value: string): string {
  const v = value.replace(/\r\n/g, "\n").trim();
  if (v.includes("\n") || v.includes(":") || v.includes('"')) {
    return `|-\n${v
      .split("\n")
      .map((line) => `  ${line}`)
      .join("\n")}`;
  }
  return `"${v.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

function sectionsToMarkdown(sections: NoteBodySection[]): string {
  const parts: string[] = [];
  for (const section of sections) {
    if (section.heading) {
      parts.push(`## ${sanitizePersonalVoice(rewriteGuideLinks(section.heading))}`);
      parts.push("");
    }
    for (const p of section.paragraphs ?? []) {
      const line = sanitizePersonalVoice(rewriteGuideLinks(p));
      if (line) {
        parts.push(line);
        parts.push("");
      }
    }
    for (const b of section.bullets ?? []) {
      parts.push(`- ${sanitizePersonalVoice(rewriteGuideLinks(b))}`);
    }
    if ((section.bullets?.length ?? 0) > 0) parts.push("");
  }
  return parts.join("\n").trim();
}

export function rescuedGuideToMarkdown(draft: RescuedGuideDraft, dateModified = "2026-12-21"): string {
  const reviewTier = draft.review_tier ?? "volatile";
  const topicKeys = draft.topic_keys ?? ["portugal"];
  const tags = draft.tags ?? ["Португалия", "практика"];
  const ctaPrimary = draft.cta_primary ?? "/ru/portugal/wizard";
  const ctaSecondary = draft.cta_secondary ?? "/ru/guides/vnj-portugaliya-d8-d7-grazhdanstvo-2026";

  const body = sectionsToMarkdown(draft.body_sections);

  const faqBlock =
    (draft.faq?.length ?? 0) >= 5
      ? `\n\n## Частые вопросы\n\n${draft.faq!
          .map((f) => `### ${sanitizePersonalVoice(f.q)}\n\n${sanitizePersonalVoice(rewriteGuideLinks(f.a))}`)
          .join("\n\n")}\n`
      : "";

  const crossLinks = `

## См. также

- [Коридор Португалия](https://www.emigro.online/ru/portugal) · [wizard](https://www.emigro.online/ru/portugal/wizard)
- [Подготовка к CIPLE / гражданству](https://academy.emigro.online/portugal/) · [тренировки CIPLE A2](https://prep2go.study/)
`;

  const official =
    (draft.official_links?.length ?? 0) > 0
      ? `\n\n## Официальные источники\n\n${draft.official_links!
          .map((l) => `- [${l.title}](${l.url})`)
          .join("\n")}\n`
      : "";

  const nota = `
> **Nota Emigro (fact-check, ${dateModified}):** пороги и тарифы сверяйте на день подачи в Finanças, AIMA, AT и на сайте консульства. Этот гайд — практический ориентир, не юридическая консультация.
`;

  const lines = [
    "---",
    `slug: ${draft.slug}`,
    `title: ${yamlString(draft.title)}`,
    `seo_title: ${yamlString(draft.seo_title)}`,
    `seo_description: ${yamlString(draft.seo_description)}`,
    `date_modified: ${dateModified}`,
    `review_tier: ${reviewTier}`,
    `excerpt: ${yamlString(draft.excerpt)}`,
    `quick_answer: ${yamlString(draft.quick_answer)}`,
    `corridor_slugs: [ru-speaking-to-portugal]`,
    `topic_keys: [${topicKeys.join(", ")}]`,
    `tags: [${tags.map((t) => (t.includes(",") ? `"${t}"` : t)).join(", ")}]`,
    `primary_intent: how-to`,
    `cta_primary: ${ctaPrimary}`,
    `cta_secondary: ${ctaSecondary}`,
  ];

  if (draft.official_links?.length) {
    lines.push("official_sources:");
    for (const s of draft.official_links) {
      lines.push(`  - url: ${s.url}`);
      lines.push(`    label: ${yamlString(s.title)}`);
    }
  }

  lines.push(`estimated_minutes: 10`);
  lines.push(`date_published: ${dateModified}`);
  lines.push("---");
  lines.push("");
  lines.push(nota.trim());
  lines.push("");
  lines.push(body);
  lines.push(faqBlock.trim());
  lines.push(official.trim());
  lines.push(crossLinks.trim());
  lines.push("");

  return lines.filter((l) => l !== undefined).join("\n");
}

export function wordCountFromMarkdown(md: string): number {
  const body = md.replace(/^---[\s\S]*?---\n/, "");
  const words = body.match(/[\p{L}\p{N}]+/gu);
  return words?.length ?? 0;
}