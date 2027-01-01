#!/usr/bin/env tsx
/**
 * Count distinct users with country marks (live Supabase).
 *   npx tsx scripts/countries-user-stats.ts /path/to/.env.local
 */
import dotenv from "dotenv";
import { createAdminClient } from "../lib/admin/supabase";

dotenv.config({ path: process.argv[2] || ".env.local" });

async function main() {
  const db = createAdminClient();
  const { data, error } = await db.from("emigro_country_marks").select("tg_user_id, updated_at");
  if (error) throw new Error(error.message);
  const users = new Set<number>();
  let latest: string | null = null;
  for (const row of data ?? []) {
    users.add(row.tg_user_id as number);
    const at = String(row.updated_at || "");
    if (!latest || at > latest) latest = at;
  }
  console.log("distinct_users_with_marks:", users.size);
  console.log("total_mark_rows:", data?.length ?? 0);
  console.log("latest_mark_updated_at:", latest ?? "none");
  console.log("note: no historical snapshot in DB for 2025-12-31; compare manually in Supabase backups if needed");
}
main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});