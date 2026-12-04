import { NextResponse } from "next/server";
import { eventTexts } from "@/lib/events/event-i18n";
import { parseCalendarLang } from "@/lib/events/calendar-locale";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/** Titles and descriptions in the language the person picked in the bot. */
export async function POST(request: Request) {
  let body: { lang?: string; slugs?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const lang = parseCalendarLang(body.lang);
  const slugs = Array.isArray(body.slugs) ? body.slugs.filter((item): item is string => typeof item === "string") : [];
  if (!lang) return NextResponse.json({ titles: {} });
  const titles = await eventTexts(lang, slugs);
  return NextResponse.json({ titles }, { headers: { "cache-control": "private, no-store" } });
}
