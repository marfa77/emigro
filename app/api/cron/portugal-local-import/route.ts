import { NextResponse } from "next/server";
import { runLocalImport } from "@/lib/events/local-import";

export const runtime = "nodejs";
export const maxDuration = 300;

/** Daily: hikes, concerts, races and matches around Porto. Stores rows, never posts to Telegram. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const summary = await runLocalImport();
    return NextResponse.json({ ok: true, ...summary });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : "failed" }, { status: 500 });
  }
}
