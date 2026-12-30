/**
 * Live check of the tracker tables with a made-up user. Leaves nothing behind.
 *   npx tsx scripts/check-countries-db.ts /path/to/.env.local
 */
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config({ path: process.argv[2] || ".env.local" });
process.env.EMIGRO_EBOT_TOKEN = "1:local-check";

const USER = 900_000_000_000_001;

function headers() {
  const params = new URLSearchParams({ auth_date: String(Math.floor(Date.now() / 1000)), user: JSON.stringify({ id: USER }) });
  const check = [...params].map(([k, v]) => `${k}=${v}`).sort().join("\n");
  const secret = createHmac("sha256", "WebAppData").update("1:local-check").digest();
  params.set("hash", createHmac("sha256", secret).update(check).digest("hex"));
  return { "x-telegram-init-data": params.toString() };
}

async function main() {
  const { createAdminClient } = await import("../lib/admin/supabase");
  const { handleMarks, supabaseMarksRepo } = await import("../lib/countries/server");
  const db = createAdminClient();
  const repo = supabaseMarksRepo();
  const call = async (method: string, body?: unknown) => {
    const res = await handleMarks(new Request("https://x.test", { method, headers: headers(), body: body ? JSON.stringify(body) : undefined }), repo);
    assert.equal(res.status, 200, `${method} ${res.status}`);
    return ((await res.json()) as { marks: unknown }).marks;
  };

  try {
    assert.deepEqual(await call("GET"), {});
    assert.deepEqual(await call("POST", { changes: { PT: "lived", JP: "want" } }), { PT: "lived", JP: "want" });
    assert.deepEqual(await call("POST", { changes: { JP: null }, merge: { PT: "been", ES: "been" } }), { PT: "lived", ES: "been" });

    const share = (row: Record<string, unknown>) => db.from("emigro_country_shares").insert({ tg_user_id: USER, ...row });
    assert.ok((await share({ token: "check-pace-bad", kind: "plan", plan_year: 2027, plan_codes: ["JP"], years_left: 150 })).error, "pace is for the map card");
    assert.equal((await share({ token: "check-pace", kind: "map", years_left: 150 })).error, null);
    assert.ok((await share({ token: "check-bad", kind: "plan" })).error, "a plan needs a year and countries");
    assert.equal((await share({ token: "check-plan", kind: "plan", plan_year: 2027, plan_codes: ["JP"] })).error, null);
    assert.equal((await db.from("emigro_country_compares").insert({ share_token: "check-plan", friend_tg_user_id: USER + 1 })).error, null);

    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (anonKey) {
      const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, anonKey, { auth: { persistSession: false } });
      for (const table of ["emigro_country_marks", "emigro_country_shares", "emigro_country_compares"]) {
        const { data, error } = await anon.from(table).select("*").limit(1);
        assert.ok(error && !data?.length, `${table} must be closed to the public key`);
      }
      console.log("public key: closed");
    } else console.log("public key: not checked, no key in env");
  } finally {
    await repo.wipe(USER);
  }
  for (const table of ["emigro_country_marks", "emigro_country_shares", "emigro_country_compares"]) {
    const { count, error } = await db.from(table).select("*", { count: "exact", head: true });
    assert.equal(error, null);
    console.log(table, "rows left:", count);
  }
  console.log("countries db: ok");
}
main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
