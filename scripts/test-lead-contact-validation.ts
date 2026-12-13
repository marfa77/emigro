import assert from "node:assert/strict";
import {
  assertValidLeadEmail,
  validateLeadEmail,
} from "../lib/leads/contact-validation";
import {
  parseBotStartPayload,
  programLeadBotStartPayload,
  webLeadBotDeepLink,
} from "../lib/telegram/deep-link";
import { decideUserRoute } from "../lib/telegram/bot/decide";
import { validateQuickLead } from "../lib/investment/quick-lead";

const tgHandle = validateLeadEmail("@palukhinaa");
assert.equal(tgHandle.ok, false);
if (!tgHandle.ok) assert.equal(tgHandle.code, "telegram_handle");

const good = validateLeadEmail("anna@mail.com");
assert.equal(good.ok, true);
if (good.ok) assert.equal(good.email, "anna@mail.com");

assert.equal(validateLeadEmail("+79001234567").ok, false);
assert.equal(validateLeadEmail("not-an-email").ok, false);

const bad = assertValidLeadEmail("@user");
assert.ok("error" in bad);

const payload = programLeadBotStartPayload("finland-family-reunification");
assert.match(payload, /^prog_finland-family-reunification$/);
assert.ok(payload.length <= 64);

assert.deepEqual(parseBotStartPayload(payload), {
  app: "request",
  source: "program_finland-family-reunification",
});

const route = decideUserRoute({ text: `/start ${payload}`, hasLiveSession: false });
assert.deepEqual(route, {
  type: "open",
  link: { app: "request", source: "program_finland-family-reunification" },
});

assert.match(webLeadBotDeepLink({ source: "program_finland-family-reunification" }), /start=prog_finland-family-reunification/);

const quick = validateQuickLead({
  source: "invest_quick",
  country: "hub",
  locale: "ru",
  budget_eur: "lt250",
  passport_citizenship: "RU",
  outcome: "residence",
  contact: "@bad",
  consent: true,
});
assert.equal(quick.ok, false);

const quickOk = validateQuickLead({
  source: "invest_quick",
  country: "hub",
  locale: "ru",
  budget_eur: "lt250",
  passport_citizenship: "RU",
  outcome: "residence",
  contact: "user@example.com",
  consent: true,
});
assert.equal(quickOk.ok, true);
if (quickOk.ok) {
  assert.equal(quickOk.value.contactType, "email");
  assert.equal(quickOk.value.contact, "user@example.com");
}

console.log("test-lead-contact-validation: ok");