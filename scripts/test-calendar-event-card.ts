import assert from "node:assert/strict";
import { preferHardEventNavigation, resolveEventCardTarget } from "../lib/events/calendar-card-link";

assert.deepEqual(resolveEventCardTarget("hike-prado", null, "/ru/portugal/calendar", ""), {
  href: "/ru/portugal/calendar/hike-prado",
  external: false,
});

assert.deepEqual(resolveEventCardTarget("hike-prado", null, "/ru/portugal/calendar", "?app=1&lang=en"), {
  href: "/ru/portugal/calendar/hike-prado?app=1&lang=en",
  external: false,
});

assert.deepEqual(resolveEventCardTarget("", "https://www.meetup.com/example/events/123/", "/ru/portugal/calendar"), {
  href: "https://www.meetup.com/example/events/123/",
  external: true,
});

assert.equal(resolveEventCardTarget("", "", "/ru/portugal/calendar"), null);
assert.equal(resolveEventCardTarget(null, "ftp://bad", "/ru/portugal/calendar"), null);

assert.equal(preferHardEventNavigation("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Barcelona 394.0.0.0"), true);
assert.equal(preferHardEventNavigation("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) CriOS/120.0.0.0"), false);
assert.equal(preferHardEventNavigation("Mozilla/5.0 Telegram/296"), true);

console.log("calendar event card link ok");