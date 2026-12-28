import type { SupabaseClient } from "@supabase/supabase-js";
import { CAMINO_COMMUNITY_GOING_SLUG } from "@/lib/camino/community";

/** event_going slugs that are not rows in outdoor_events (must not appear on Porto calendar). */
const STANDALONE_GOING_SLUGS: ReadonlySet<string> = new Set([CAMINO_COMMUNITY_GOING_SLUG]);

export function isStandaloneGoingSlug(slug: string): boolean {
  return STANDALONE_GOING_SLUGS.has(slug);
}

export async function canWriteEventGoing(db: SupabaseClient, slug: string): Promise<boolean> {
  if (isStandaloneGoingSlug(slug)) return true;
  const { data } = await db.from("outdoor_events").select("slug").eq("slug", slug).maybeSingle();
  return !!data;
}