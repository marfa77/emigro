import { NextResponse } from "next/server";
import { ensureEbotCommands } from "@/lib/telegram/ebot-commands";
import { ensureEbotWebhook } from "@/lib/telegram/ebot-webhook";

export const runtime = "nodejs";
export const maxDuration = 30;
export const dynamic = "force-dynamic";

/** Hourly self-heal for @emigro_ebot Telegram webhook (URL + secret_token). */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [result, commands] = await Promise.all([ensureEbotWebhook(), ensureEbotCommands()]);
  if (!result.ok) {
    return NextResponse.json(result, { status: result.error?.includes("missing") ? 503 : 500 });
  }
  return NextResponse.json({ ...result, commands_ok: commands });
}