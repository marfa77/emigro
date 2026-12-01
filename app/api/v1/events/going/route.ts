import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/admin/supabase";
import { SITE_SESSION_COOKIE, readSiteUser } from "@/lib/telegram/site-session";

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

export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug");
  if (!validSlug(slug)) return NextResponse.json({ error: "slug required" }, { status: 400 });
  const user = readSiteUser(cookies().get(SITE_SESSION_COOKIE)?.value);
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
    return NextResponse.json(
      { ...state, me, user: user ? { name: user.first_name || user.username || "Вы" } : null },
      { headers: { "cache-control": "private, no-store" } }
    );
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "failed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = readSiteUser(cookies().get(SITE_SESSION_COOKIE)?.value);
  if (!user) return NextResponse.json({ error: "Sign in with Telegram first" }, { status: 401 });
  let body: { slug?: string; going?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const slug = body.slug ?? null;
  if (!validSlug(slug)) return NextResponse.json({ error: "slug required" }, { status: 400 });
  const db = createAdminClient();
  const { data: event } = await db.from("outdoor_events").select("slug").eq("slug", slug).maybeSingle();
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });
  const result =
    body.going === false
      ? await db.from("event_going").delete().eq("event_slug", slug).eq("tg_user_id", user.id)
      : await db.from("event_going").upsert(
          { event_slug: slug, tg_user_id: user.id, first_name: user.first_name ?? null, username: user.username ?? null, photo_url: user.photo_url ?? null },
          { onConflict: "event_slug,tg_user_id" }
        );
  if (result.error) return NextResponse.json({ error: result.error.message }, { status: 500 });
  const state = await snapshot(slug, user.id);
  return NextResponse.json({ ...state, me: body.going !== false, user: { name: user.first_name || user.username || "Вы" } });
}
