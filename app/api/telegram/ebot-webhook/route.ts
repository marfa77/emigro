import { waitUntil } from "@vercel/functions";
import { NextResponse } from "next/server";
import { handleEbotUpdate } from "@/lib/telegram/ebot-onboarding";
import { ebotToken } from "@/lib/telegram/ebot";

export const runtime = "nodejs";
export const maxDuration = 30;

function allowed(request: Request): boolean {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  if (!expected) return true;
  return request.headers.get("x-telegram-bot-api-secret-token") === expected;
}

/** @emigro_ebot. Language choice, then the calendar. Not the chat bot. */
export async function POST(request: Request) {
  if (!ebotToken()) return NextResponse.json({ ok: false, error: "Bot is not configured" }, { status: 503 });
  if (!allowed(request)) return NextResponse.json({ ok: false, error: "Invalid webhook secret" }, { status: 401 });
  let update: Parameters<typeof handleEbotUpdate>[0];
  try {
    update = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }
  waitUntil(handleEbotUpdate(update).catch((err) => console.error("[ebot]", err instanceof Error ? err.message : err)));
  return NextResponse.json({ ok: true });
}
