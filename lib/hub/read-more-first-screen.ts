import { loadGuide } from "@/lib/guides/load";
import { guidePath } from "@/lib/guides/paths";

/** Curated «Читайте дальше» on /ru — guides with organic search traction. */
export const RU_HUB_READ_MORE_SLUGS = [
  "nebezopasnye-goroda-evropy-2026",
  "put-santyago-porto-camino-portugues-2026",
  "prodlenie-vnzh-portugaliya-aima-2026",
  "rabota-v-evrope-dlya-rossiyan-2026",
  "vnj-skandinaviya-2026",
] as const;

/** Curated links on /ru/portugal only (Portugal-relevant inventory). */
export const RU_PORTUGAL_READ_MORE_SLUGS = [
  "put-santyago-porto-camino-portugues-2026",
  "prodlenie-vnzh-portugaliya-aima-2026",
  "arenda-dolgosrok-porto-braga-2026",
] as const;

export type ReadMoreFirstScreenLink = {
  href: string;
  title: string;
  hint?: string;
};

function excerptHint(excerpt: string | undefined): string | undefined {
  if (!excerpt) return undefined;
  const oneLine = excerpt.replace(/\s+/g, " ").trim();
  if (oneLine.length <= 120) return oneLine;
  return `${oneLine.slice(0, 117)}…`;
}

/** Server-only: resolve slugs to crawlable guide links (drops missing guides). */
export function resolveReadMoreLinks(slugs: readonly string[]): ReadMoreFirstScreenLink[] {
  const out: ReadMoreFirstScreenLink[] = [];
  for (const slug of slugs) {
    if (slug === "griby-severa-portugalii") continue;
    const guide = loadGuide(slug);
    if (!guide) continue;
    const title = guide.title.replace(/\s+/g, " ").trim();
    out.push({
      href: guidePath(slug),
      title,
      hint: excerptHint(guide.excerpt),
    });
  }
  return out;
}