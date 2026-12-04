#!/usr/bin/env tsx
/**
 * Register Telegram webhook for @emigro_ebot (Emigro Events / calendar Mini App).
 *
 * Usage:
 *   npx tsx scripts/set-ebot-webhook.ts
 *   npx tsx scripts/set-ebot-webhook.ts --url https://www.emigro.online/api/telegram/ebot-webhook
 *   npx tsx scripts/set-ebot-webhook.ts --delete
 */

import "dotenv/config";
import { ensureEbotWebhook, expectedEbotWebhookUrl } from "../lib/telegram/ebot-webhook";

function botToken(): string {
  return (process.env.EMIGRO_EBOT_TOKEN || "").trim();
}

async function main(): Promise<number> {
  const args = process.argv.slice(2);
  const deleteWebhook = args.includes("--delete");
  const urlIdx = args.indexOf("--url");
  const urlArg = urlIdx >= 0 ? args[urlIdx + 1] : undefined;

  const token = botToken();
  if (!token) {
    console.error("EMIGRO_EBOT_TOKEN is not set (@emigro_ebot from BotFather)");
    return 1;
  }

  const base = `https://api.telegram.org/bot${token}`;

  if (deleteWebhook) {
    const res = await fetch(`${base}/deleteWebhook`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ drop_pending_updates: false }),
    });
    const data = await res.json();
    console.log("Webhook deleted:", data);
    return data.ok ? 0 : 1;
  }

  const webhookUrl = urlArg || expectedEbotWebhookUrl();
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  if (!secret) {
    console.error("TELEGRAM_WEBHOOK_SECRET is not set");
    return 1;
  }

  const setRes = await fetch(`${base}/setWebhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      url: webhookUrl,
      secret_token: secret,
      allowed_updates: ["message", "callback_query"],
      drop_pending_updates: false,
    }),
  });
  const setData = (await setRes.json()) as { ok?: boolean; description?: string };
  if (!setData.ok) {
    console.error("setWebhook failed:", setData);
    return 1;
  }

  console.log("Webhook set:", webhookUrl);
  console.log("Secret token configured (TELEGRAM_WEBHOOK_SECRET)");

  const ensured = await ensureEbotWebhook();
  console.log("ensureEbotWebhook:", { ok: ensured.ok, url: ensured.url, changed: ensured.changed });
  if (ensured.last_error_message) {
    console.warn("last_error:", ensured.last_error_message);
  }

  const meRes = await fetch(`${base}/getMe`);
  const meData = (await meRes.json()) as { result?: { username?: string; id?: number } };
  if (meData.result?.username) {
    console.log("Bot:", `@${meData.result.username} (id ${meData.result.id})`);
  }

  return 0;
}

main().then((code) => process.exit(code));