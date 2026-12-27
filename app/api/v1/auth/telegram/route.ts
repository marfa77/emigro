import { NextResponse } from "next/server";
import { rememberSiteUser } from "@/lib/events/members";
import { validateEventsTelegramLogin } from "@/lib/telegram/validate-login";
import { SITE_SESSION_COOKIE, SITE_SESSION_MAX_AGE, sessionCookieDomain, signSiteUser } from "@/lib/telegram/site-session";

export const dynamic = "force-dynamic";

/** Telegram Login Widget payload → signed session cookie on .emigro.online. */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const payload = {
    id: body.id,
    first_name: body.first_name,
    last_name: body.last_name,
    username: body.username,
    photo_url: body.photo_url,
    auth_date: body.auth_date,
    hash: body.hash,
  };
  if (!validateEventsTelegramLogin(payload)) {
    return NextResponse.json({ error: "Invalid Telegram login" }, { status: 400 });
  }
  const user = {
    id: Number(body.id),
    first_name: typeof body.first_name === "string" ? body.first_name : undefined,
    username: typeof body.username === "string" ? body.username : undefined,
    photo_url: typeof body.photo_url === "string" ? body.photo_url : undefined,
  };
  const token = signSiteUser(user);
  if (!token) return NextResponse.json({ error: "Login is not configured" }, { status: 503 });
  await rememberSiteUser(user);
  const response = NextResponse.json({ ok: true });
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

/** Sign out on every emigro host. */
export async function DELETE(request: Request) {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SITE_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    domain: sessionCookieDomain(request.headers.get("host")),
  });
  return response;
}
