#!/usr/bin/env tsx
/**
 * setMyCommands for @emigro_ebot (countries + calendar).
 *
 *   npx tsx scripts/set-ebot-commands.ts
 */
import { resolve } from "node:path";
import dotenv from "dotenv";
import { ensureEbotCommands } from "../lib/telegram/ebot-commands";

dotenv.config({ path: resolve(process.cwd(), ".env.local") });
dotenv.config({ path: resolve(process.cwd(), ".env") });

async function main(): Promise<number> {
  if (!process.env.EMIGRO_EBOT_TOKEN?.trim()) {
    console.error("EMIGRO_EBOT_TOKEN is not set");
    return 1;
  }
  const ok = await ensureEbotCommands();
  if (!ok) {
    console.error("setMyCommands failed for @emigro_ebot");
    return 1;
  }
  console.log("@emigro_ebot commands set (default, ru, en)");
  return 0;
}

main().then((code) => process.exit(code));