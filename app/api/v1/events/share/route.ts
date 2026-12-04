import { NextResponse } from "next/server";
import { eventInviteResult } from "@/lib/events/event-invite";
import { getPortugalEvent } from "@/lib/events/portugal-calendar";
import { portugalSatelliteUrl } from "@/lib/site-url";
import { openWebAppSession } from "@/lib/telegram/webapp-auth";

export const dynamic = "force-dynamic";

function validSlug(slug: unknown): slug is string {
  return typeof slug === "string" && /^[a-z0-9-]{1,120}$/.test(slug);
}

/**
 * Prepares the native Telegram «send to chat» card for this Mini App user.
 * The same id can be shared again to the next friend or group until it expires.
 */
export async function POST(request: Request) {
  let body: { slug?: unknown; initData?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!validSlug(body.slug)) return NextResponse.json({ error: "slug required" }, { status: 400 });
  const session = openWebAppSession(typeof body.initData === "string" ? body.initData : null);
  if (!session) return NextResponse.json({ error: "Open the calendar from the bot to share inside Telegram" }, { status: 401 });

  const event = await getPortugalEvent(body.slug);
  if (!event) return NextResponse.json({ error: "Event not found" }, { status: 404 });

  const pageUrl = portugalSatelliteUrl(`/calendar/${event.slug}`);
  const prepared = await fetch(`https://api.telegram.org/bot${session.token}/savePreparedInlineMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      user_id: session.user.id,
      result: eventInviteResult(event, pageUrl),
      allow_user_chats: true,
      allow_group_chats: true,
    }),
  });
  const data = (await prepared.json().catch(() => null)) as {
    ok?: boolean;
    description?: string;
    result?: { id?: string; expiration_date?: number };
  } | null;
  const id = data?.ok ? data.result?.id : undefined;
  if (!id) {
    console.warn("[event-share] prepare failed:", prepared.status, data?.description || "no id");
    return NextResponse.json({ error: "Telegram did not prepare the message" }, { status: 502 });
  }
  return NextResponse.json({ id, expiration_date: data?.result?.expiration_date ?? null });
}
