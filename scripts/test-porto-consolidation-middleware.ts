import assert from "node:assert/strict";
import { resolvePortoConsolidationAction } from "@/lib/porto-consolidation/redirect-map";
import { PORTO_RESCUED_GUIDE_SLUGS, wwwGuideUrl } from "@/lib/porto-consolidation/constants";

assert.equal(PORTO_RESCUED_GUIDE_SLUGS.length, 14);

function redirect(path: string) {
  const a = resolvePortoConsolidationAction(path);
  assert.equal(a.kind, "redirect");
  if (a.kind !== "redirect") throw new Error("expected redirect");
  return a.destination;
}

function gone(path: string) {
  const a = resolvePortoConsolidationAction(path);
  assert.equal(a.kind, "gone");
}

assert.equal(
  redirect("/notes/kak-otkryt-bankovskiy-schet-portugalia-2026"),
  wwwGuideUrl("kak-otkryt-bankovskiy-schet-portugalia-2026"),
);
assert.equal(
  redirect("/notes/aima-agora-zapis-2026"),
  "https://www.emigro.online/ru/guides/prodlenie-vnzh-portugaliya-aima-2026",
);
assert.equal(redirect("/notes/ciple-guide-2026"), "https://academy.emigro.online/portugal/");
assert.equal(redirect("/tag/arenda"), wwwGuideUrl("arenda-dolgosrok-porto-braga-2026"));
assert.equal(redirect("/"), "https://www.emigro.online/ru/portugal");
assert.equal(redirect("/guides"), "https://www.emigro.online/ru/portugal");

gone("/doma/atlantic-villas");
gone("/novostroyki/foo");
assert.equal(redirect("/calendar"), "https://www.emigro.online/ru/portugal/calendar");
assert.equal(redirect("/calendar/porto"), "https://www.emigro.online/ru/portugal/calendar");
assert.equal(redirect("/calendar/lisboa"), "https://www.emigro.online/ru/portugal/calendar");
assert.equal(redirect("/calendar/porto/some-event"), "https://www.emigro.online/ru/portugal/calendar/some-event");
assert.equal(redirect("/calendar/porto-meetup"), "https://www.emigro.online/ru/portugal/calendar/porto-meetup");
assert.equal(redirect("/calendar/some-event"), "https://www.emigro.online/ru/portugal/calendar/some-event");
assert.equal(redirect("/calendar/some-event/ics"), "https://www.emigro.online/ru/portugal/calendar/some-event/ics");
assert.equal(
  redirect("/notes/put-santyago-porto-camino-portugues-2026"),
  wwwGuideUrl("put-santyago-porto-camino-portugues-2026"),
);
gone("/sitemap.xml");

assert.equal(resolvePortoConsolidationAction("/_next/static/chunks/foo.js").kind, "next");
assert.equal(resolvePortoConsolidationAction("/robots.txt").kind, "next");

console.log("test-porto-consolidation-middleware: ok");