import { createAdminClient } from "@/lib/admin/supabase";
import type { CalendarLang } from "@/lib/events/calendar-locale";

export type EventText = { title: string; description: string | null };

const SLUG = /^[a-z0-9-]{1,120}$/;

/** English and Portuguese titles. Russian and original use the stored announcement. */
export async function eventTexts(lang: CalendarLang, slugs: string[]): Promise<Record<string, EventText>> {
  if (lang !== "en" && lang !== "pt") return {};
  const ids = [...new Set(slugs.filter((slug) => SLUG.test(slug)))].slice(0, 40);
  if (!ids.length) return {};
  const db = createAdminClient();
  const { data, error } = await db.from("event_i18n").select("event_slug,title,description").eq("lang", lang).in("event_slug", ids);
  if (error) return {};
  const found: Record<string, EventText> = {};
  for (const row of data ?? []) {
    found[row.event_slug] = { title: row.title, description: row.description };
  }
  const missing = ids.filter((slug) => !found[slug]);
  if (!missing.length) return found;
  const { data: events } = await db.from("outdoor_events").select("slug,title,description").in("slug", missing);
  const source = (events ?? []).filter((row) => typeof row.title === "string" && row.title.trim());
  const translated = await translateBatch(
    lang,
    source.map((row) => ({ slug: row.slug as string, title: row.title as string, description: (row.description as string | null) || null }))
  );
  if (translated.length) {
    await db.from("event_i18n").upsert(
      translated.map((row) => ({ event_slug: row.slug, lang, title: row.title, description: row.description })),
      { onConflict: "event_slug,lang" }
    );
    for (const row of translated) found[row.slug] = { title: row.title, description: row.description };
  }
  return found;
}

async function translateBatch(
  lang: "en" | "pt",
  items: Array<{ slug: string; title: string; description: string | null }>
): Promise<Array<{ slug: string; title: string; description: string | null }>> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || !items.length) return [];
  const language = lang === "pt" ? "European Portuguese (Portugal)" : "English";
  const chunk = items.slice(0, 20).map((item) => ({
    id: item.slug,
    title: item.title,
    description: (item.description || "").slice(0, 500),
  }));
  const prompt = `Translate these Porto and Lisbon event listings into ${language}.
Rules:
- Keep venue names, brand names, people and team names as they are.
- title: one short line, no emoji.
- description: at most two sentences, only what the source says. Empty string if there is nothing to say.
Return only a JSON array of {"id","title","description"} in the same order.

${JSON.stringify(chunk)}`;
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, responseMimeType: "application/json" },
      }),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
    const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("") || "[]";
    const rows = JSON.parse(text) as Array<{ id?: string; title?: string; description?: string }>;
    const byId = new Map(items.map((item) => [item.slug, item]));
    return rows.flatMap((row) => {
      const source = row.id ? byId.get(row.id) : undefined;
      if (!source || typeof row.title !== "string" || !row.title.trim()) return [];
      return [{ slug: source.slug, title: row.title.trim(), description: row.description?.trim() || null }];
    });
  } catch {
    return [];
  }
}
