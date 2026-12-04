import { NextResponse } from "next/server";
import { rememberSiteUser } from "@/lib/events/members";
import { readBotEntry, SITE_SESSION_COOKIE, SITE_SESSION_MAX_AGE, sessionCookieDomain, signSiteUser } from "@/lib/telegram/site-session";
import { openWebAppSession } from "@/lib/telegram/webapp-auth";

export const dynamic = "force-dynamic";

/** The calendar is already open inside the bot. The signed button, or initData, is the login. */
export async function POST(request: Request) {
  let body: { initData?: unknown; auth?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const fromEntry = readBotEntry(typeof body.auth === "string" ? body.auth : null);
  const session = fromEntry ? null : openWebAppSession(typeof body.initData === "string" ? body.initData : null);
  if (!fromEntry && !session) return NextResponse.json({ error: "Open the calendar from the bot" }, { status: 401 });

  const user = fromEntry
    ? { id: fromEntry.id, first_name: fromEntry.first_name, username: fromEntry.username, photo_url: fromEntry.photo_url }
    : {
        id: session!.user.id,
        first_name: session!.user.first_name,
        username: session!.user.username,
        photo_url: session!.user.photo_url,
      };
  const token = signSiteUser(user);
  if (!token) return NextResponse.json({ error: "Login is not configured" }, { status: 503 });
  await rememberSiteUser(user);

  const response = NextResponse.json({ user: { name: user.first_name || user.username || "Вы" } });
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
