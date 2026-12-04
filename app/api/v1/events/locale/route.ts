import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/admin/supabase";
import { parseCalendarCity, parseCalendarLang, type CalendarLang } from "@/lib/events/calendar-locale";
import { openWebAppSession } from "@/lib/telegram/webapp-auth";

export const dynamic = "force-dynamic";

async function saveLang(userId: number, lang: CalendarLang): Promise<void> {
  await createAdminClient().from("calendar_user_lang").upsert(
    { tg_user_id: userId, lang, updated_at: new Date().toISOString() },
    { onConflict: "tg_user_id" }
  );
}

/** The language this person picked in @emigro_ebot. */
export async function GET(request: Request) {
  const session = openWebAppSession(request.headers.get("x-telegram-init-data"));
  if (!session) return NextResponse.json({ lang: null });
  const { data } = await createAdminClient().from("calendar_user_lang").select("lang,city").eq("tg_user_id", session.user.id).maybeSingle();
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
  const session = openWebAppSession(body.initData || request.headers.get("x-telegram-init-data"));
  if (!lang || !session) return NextResponse.json({ error: "Open the calendar from the bot" }, { status: 401 });
  await saveLang(session.user.id, lang);
  return NextResponse.json({ lang });
}
