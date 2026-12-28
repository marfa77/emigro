import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/admin/supabase";
import { canWriteEventGoing } from "@/lib/events/going-allowlist";
import { rememberSiteUser } from "@/lib/events/members";
import { SITE_SESSION_COOKIE, SITE_SESSION_MAX_AGE, readBotEntry, readSiteUser, sessionCookieDomain, signSiteUser, type SiteUser } from "@/lib/telegram/site-session";
import { openWebAppSession } from "@/lib/telegram/webapp-auth";

export const dynamic = "force-dynamic";

type GoingRow = { tg_user_id: number; first_name: string | null; username: string | null; photo_url: string | null };

function validSlug(slug: string | null): slug is string {
  return !!slug && /^[a-z0-9-]{1,120}$/.test(slug);
}

async function snapshot(slug: string, meId: number | null) {
  const db = createAdminClient();
  const { data, count, error } = await db
    .from("event_going")
    .select("tg_user_id,first_name,username,photo_url", { count: "exact" })
    .eq("event_slug", slug)
    .order("created_at", { ascending: true })
    .limit(48);
  if (error) throw new Error(error.message);
  const rows = (data ?? []) as GoingRow[];
  return {
    count: count ?? rows.length,
    me: meId !== null && rows.some((row) => row.tg_user_id === meId),
    people: rows.map((row) => ({ name: row.first_name || row.username || "Участник", username: row.username, photo: row.photo_url })),
  };
}

async function currentUser(request: Request, initData?: unknown, auth?: unknown, bodySlug?: string): Promise<SiteUser | null> {
  const slugRaw = bodySlug ?? new URL(request.url).searchParams.get("slug");
  const slug = validSlug(slugRaw) ? slugRaw : null;
  const fromCookie = readSiteUser(cookies().get(SITE_SESSION_COOKIE)?.value);
  if (fromCookie) return fromCookie;
  const entryRaw = typeof auth === "string" ? auth : request.headers.get("x-bot-entry");
  const fromEntry = readBotEntry(entryRaw);
  if (fromEntry) {
    await rememberSiteUser(fromEntry, slug);
    return fromEntry;
  }
  const raw = typeof initData === "string" ? initData : request.headers.get("x-telegram-init-data");
  const session = openWebAppSession(raw);
  if (!session) return null;
  const user: SiteUser = {
    id: session.user.id,
    first_name: session.user.first_name,
    username: session.user.username,
    photo_url: session.user.photo_url,
  };
  await rememberSiteUser(user, slug);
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

export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug");
  if (!validSlug(slug)) return NextResponse.json({ error: "slug required" }, { status: 400 });
  const hadCookie = Boolean(readSiteUser(cookies().get(SITE_SESSION_COOKIE)?.value));
  const user = await currentUser(request);
  try {
    const state = await snapshot(slug, user?.id ?? null);
    let me = state.me;
    if (user && !me) {
      const { data } = await createAdminClient()
        .from("event_going")
        .select("tg_user_id")
        .eq("event_slug", slug)
        .eq("tg_user_id", user.id)
        .maybeSingle();
      me = !!data;
    }
    const response = NextResponse.json(
      { ...state, me, user: user ? { name: user.first_name || user.username || "Вы" } : null },
      { headers: { "cache-control": "private, no-store" } }
    );
    return user ? withSessionCookie(response, request, user, hadCookie) : response;
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "failed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let body: { slug?: string; going?: boolean; initData?: string; auth?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const hadCookie = Boolean(readSiteUser(cookies().get(SITE_SESSION_COOKIE)?.value));
  const user = await currentUser(request, body.initData, body.auth, typeof body.slug === "string" ? body.slug : undefined);
  if (!user) return NextResponse.json({ error: "Sign in with Telegram first" }, { status: 401 });
  const slug = body.slug ?? null;
  if (!validSlug(slug)) return NextResponse.json({ error: "slug required" }, { status: 400 });
  const db = createAdminClient();
  if (!(await canWriteEventGoing(db, slug))) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }
  const result =
    body.going === false
      ? await db.from("event_going").delete().eq("event_slug", slug).eq("tg_user_id", user.id)
      : await db.from("event_going").upsert(
          { event_slug: slug, tg_user_id: user.id, first_name: user.first_name ?? null, username: user.username ?? null, photo_url: user.photo_url ?? null },
          { onConflict: "event_slug,tg_user_id" }
        );
  if (result.error) return NextResponse.json({ error: result.error.message }, { status: 500 });
  const state = await snapshot(slug, user.id);
  return withSessionCookie(
    NextResponse.json({ ...state, me: body.going !== false, user: { name: user.first_name || user.username || "Вы" } }),
    request,
    user,
    hadCookie
  );
}
