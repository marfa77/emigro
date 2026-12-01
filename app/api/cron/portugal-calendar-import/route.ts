import { NextResponse } from "next/server";
import { runAggregatorImport } from "@/lib/events/aggregators";

export const runtime = "nodejs";
export const maxDuration = 300;

/** Daily: Luma, Meetup, Eventbrite and Gancio events around Porto into the satellite calendar. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const summary = await runAggregatorImport();
    return NextResponse.json({ ok: true, ...summary });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : "failed" }, { status: 500 });
  }
}
