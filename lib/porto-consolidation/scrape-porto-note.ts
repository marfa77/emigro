import type { CommunityNoteFaq, NoteBodySection } from "@/lib/community-notes/types";

export type ScrapedPortoNote = {
  title: string;
  seo_title: string;
  seo_description: string;
  quick_answer: string;
  body_sections: NoteBodySection[];
  faq: CommunityNoteFaq[];
};

function decodeHtml(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function stripTags(html: string): string {
  return decodeHtml(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

function extractMeta(html: string, name: string): string {
  const re = new RegExp(`<meta name="${name}" content="([^"]*)"`, "i");
  const m = html.match(re);
  return m ? decodeHtml(m[1]) : "";
}

function extractTitle(html: string): string {
  const m = html.match(/<title>([^<]+)/i);
  return m ? decodeHtml(m[1]).replace(/\s*\|\s*Emigro.*/i, "").trim() : "";
}

function extractQuickAnswer(html: string): string {
  const m = html.match(/Короткий ответ<\/p><p[^>]*>([\s\S]*?)<\/p>/i);
  return m ? stripTags(m[1]) : "";
}

function extractSections(html: string): NoteBodySection[] {
  const slices: NoteBodySection[] = [];
  const re = /<h2[^>]*>([^<]+)<\/h2>([\s\S]*?)(?=<h2[^>]*>|$)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const heading = stripTags(m[1]);
    if (!heading || heading === "Частые вопросы" || heading === "Содержание") continue;
    const chunk = m[2] ?? "";
    const paragraphs: string[] = [];
    const bullets: string[] = [];
    const pRe = /<p[^>]*>([\s\S]*?)<\/p>/gi;
    let pm: RegExpExecArray | null;
    while ((pm = pRe.exec(chunk))) {
      const t = stripTags(pm[1]);
      if (t && !t.startsWith("Читайте также")) paragraphs.push(t);
    }
    const liRe = /<li[^>]*>([\s\S]*?)<\/li>/gi;
    let lm: RegExpExecArray | null;
    while ((lm = liRe.exec(chunk))) {
      const t = stripTags(lm[1]);
      if (t) bullets.push(t);
    }
    if (paragraphs.length || bullets.length) {
      slices.push({ heading, paragraphs, bullets });
    }
  }
  return slices;
}

function extractFaq(html: string): CommunityNoteFaq[] {
  const faq: CommunityNoteFaq[] = [];
  const faqBlock = html.match(/Частые вопросы[\s\S]*$/i)?.[0] ?? "";
  const re = /<h3[^>]*>([^<]+)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(faqBlock))) {
    faq.push({ q: stripTags(m[1]), a: stripTags(m[2]) });
  }
  return faq;
}

export async function scrapePortoNote(slug: string): Promise<ScrapedPortoNote> {
  const url = `https://porto.emigro.online/notes/${slug}`;
  const res = await fetch(url, { headers: { "user-agent": "EmigroPortoMigrate/1.0" } });
  if (!res.ok) throw new Error(`fetch ${url}: ${res.status}`);
  const html = await res.text();
  const seoTitle = extractMeta(html, "og:title") || extractTitle(html);
  return {
    title: extractTitle(html) || seoTitle,
    seo_title: seoTitle.slice(0, 60),
    seo_description: extractMeta(html, "description").slice(0, 160),
    quick_answer: extractQuickAnswer(html) || extractMeta(html, "description"),
    body_sections: extractSections(html),
    faq: extractFaq(html),
  };
}