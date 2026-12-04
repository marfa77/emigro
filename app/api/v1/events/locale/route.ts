import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/admin/supabase";
import { parseCalendarCity, parseCalendarLang, type CalendarLang } from "@/lib/events/calendar-locale";
import { readBotEntry, readSiteUser, SITE_SESSION_COOKIE } from "@/lib/telegram/site-session";
import { openWebAppSession } from "@/lib/telegram/webapp-auth";

export const dynamic = "force-dynamic";

async function saveLang(userId: number, lang: CalendarLang): Promise<void> {
  await createAdminClient().from("calendar_user_lang").upsert(
    { tg_user_id: userId, lang, updated_at: new Date().toISOString() },
    { onConflict: "tg_user_id" }
  );
}

/** The language this person picked in @emigro_ebot. */
function userId(request: Request, initData?: string | null): number | null {
  const fromCookie = readSiteUser(cookies().get(SITE_SESSION_COOKIE)?.value);
  if (fromCookie) return fromCookie.id;
  const fromEntry = readBotEntry(request.headers.get("x-bot-entry"));
  if (fromEntry) return fromEntry.id;
  const session = openWebAppSession(initData || request.headers.get("x-telegram-init-data"));
  return session?.user.id ?? null;
}

export async function GET(request: Request) {
  const id = userId(request);
  if (!id) return NextResponse.json({ lang: null, city: null });
  const { data } = await createAdminClient().from("calendar_user_lang").select("lang,city").eq("tg_user_id", id).maybeSingle();
  return NextResponse.json({ lang: parseCalendarLang(data?.lang), city: parseCalendarCity(data?.city) });
}

export async function POST(request: Request) {
  let body: { lang?: string; initData?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const lang = parseCalendarLang(body.lang);
  const id = userId(request, body.initData);
  if (!lang || !id) return NextResponse.json({ error: "Open the calendar from the bot" }, { status: 401 });
  await saveLang(id, lang);
  return NextResponse.json({ lang });
}
