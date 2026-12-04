import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/admin/supabase";
import { rememberSiteUser } from "@/lib/events/members";
import { SITE_SESSION_COOKIE, SITE_SESSION_MAX_AGE, readSiteUser, sessionCookieDomain, signSiteUser, type SiteUser } from "@/lib/telegram/site-session";
import { openWebAppSession } from "@/lib/telegram/webapp-auth";

export const dynamic = "force-dynamic";

const SLUG = /^[a-z0-9-]{1,120}$/;

async function currentUser(request: Request, initData?: unknown): Promise<SiteUser | null> {
  const fromCookie = readSiteUser(cookies().get(SITE_SESSION_COOKIE)?.value);
  if (fromCookie) return fromCookie;
  const raw = typeof initData === "string" ? initData : request.headers.get("x-telegram-init-data");
  const session = openWebAppSession(raw);
  if (!session) return null;
  const user: SiteUser = {
    id: session.user.id,
    first_name: session.user.first_name,
    username: session.user.username,
    photo_url: session.user.photo_url,
  };
  await rememberSiteUser(user);
  return user;
}

function withSessionCookie(response: NextResponse, request: Request, user: SiteUser, hadCookie: boolean) {
  if (hadCookie) return response;
  const token = signSiteUser(user);
  if (!token) return response;
  response.cookies.set(SITE_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SITE_SESSION_MAX_AGE,
    domain: sessionCookieDomain(request.headers.get("host")),
  });
  return response;
}

/** Heart on a card. The bot can only remind about saves it has stored. */
export async function POST(request: Request) {
  let body: { slug?: string; saved?: boolean; slugs?: unknown; initData?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const hadCookie = Boolean(readSiteUser(cookies().get(SITE_SESSION_COOKIE)?.value));
  const user = await currentUser(request, body.initData);
  if (!user) return NextResponse.json({ error: "Open the calendar from the bot" }, { status: 401 });

  const db = createAdminClient();
  const slugs = Array.isArray(body.slugs) ? body.slugs.filter((item): item is string => typeof item === "string" && SLUG.test(item)).slice(0, 100) : [];
  if (slugs.length) {
    const { error } = await db.from("event_saved").upsert(
      slugs.map((event_slug) => ({ event_slug, tg_user_id: user.id })),
      { onConflict: "event_slug,tg_user_id" }
    );
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (typeof body.slug === "string" && SLUG.test(body.slug)) {
    const result =
      body.saved === false
        ? await db.from("event_saved").delete().eq("event_slug", body.slug).eq("tg_user_id", user.id)
        : await db.from("event_saved").upsert({ event_slug: body.slug, tg_user_id: user.id }, { onConflict: "event_slug,tg_user_id" });
    if (result.error) return NextResponse.json({ error: result.error.message }, { status: 500 });
  }

  return withSessionCookie(NextResponse.json({ ok: true }), request, user, hadCookie);
}
