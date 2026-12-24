import type { GuideFrontmatter } from "@/lib/guides/types";

/** Russian spellings people type for terms that guides keep in Latin script. */
const ALIASES: Record<string, string[]> = {
  камино: ["camino", "сантьяго"],
  сантьяго: ["santiago", "camino"],
  santiago: ["сантьяго", "camino"],
  ниф: ["nif"],
  ягуар: ["jaguar", "автомобил"],
  jaguar: ["ягуар", "автомобил"],
  автомобиль: ["автомобил"],
  car: ["автомобил"],
  ние: ["nie"],
  аима: ["aima"],
  бекхэм: ["beckham"],
  бекхем: ["beckham"],
  кочевник: ["nomad"],
  номад: ["nomad"],
  удаленка: ["nomad"],
  айбан: ["iban"],
  машина: ["автомобил"],
  машину: ["автомобил"],
  врач: ["медицин", "sns"],
  садик: ["школ"],
  тайланд: ["таиланд"],
  эмираты: ["оаэ"],
  дубай: ["dubaj", "оаэ"],
};

const STOP_WORDS = new Set(["в", "во", "на", "из", "и", "с", "со", "для", "по", "как", "о", "об", "к", "от", "до", "или", "за", "гайд", "гайды"]);

export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/й/g, "\u0001")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\u0001/g, "й")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Drops the ending of longer Cyrillic words, so «налоги» also finds «налогов». */
function stem(word: string): string {
  if (!/^[а-я]+$/.test(word) || word.length < 5) return word;
  return word.slice(0, Math.max(4, word.length - 2));
}

function tokenVariants(token: string): string[] {
  const base = stem(token);
  const aliases = Object.entries(ALIASES)
    .filter(([key]) => key === token || (token.length >= 5 && stem(key) === base))
    .flatMap(([, values]) => values);
  return [base, ...aliases];
}

function hasWordStart(paddedText: string, variants: string[]): boolean {
  return variants.some((variant) => paddedText.includes(` ${variant}`));
}

/** Every word of the query must match; title and tags outrank the description. */
export function searchGuides(guides: GuideFrontmatter[], query: string): GuideFrontmatter[] {
  const all = normalizeSearchText(query).split(" ").filter(Boolean);
  const meaningful = all.filter((word) => !STOP_WORDS.has(word));
  const tokens = (meaningful.length > 0 ? meaningful : all).map(tokenVariants);
  if (tokens.length === 0) return [];

  return guides
    .map((guide) => {
      const pad = (value: string) => ` ${normalizeSearchText(value)} `;
      const title = pad(guide.title);
      const tags = pad((guide.tags ?? []).join(" "));
      const rest = pad(
        [guide.seo_title, guide.excerpt, guide.seo_description, guide.quick_answer, guide.slug, (guide.topic_keys ?? []).join(" ")]
          .filter(Boolean)
          .join(" "),
      );
      let score = 0;
      for (const variants of tokens) {
        const hit =
          (hasWordStart(title, variants) ? 10 : 0) +
          (hasWordStart(tags, variants) ? 5 : 0) +
          (hasWordStart(rest, variants) ? 1 : 0);
        if (hit === 0) return { guide, score: 0 };
        score += hit;
      }
      return { guide, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.guide.title.localeCompare(b.guide.title, "ru"))
    .map((entry) => entry.guide);
}
