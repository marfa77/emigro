import assert from "node:assert/strict";
import { htmlUiLocaleFromPathname } from "@/lib/locale";

assert.equal(htmlUiLocaleFromPathname("/en/invest/portugal"), "en");
assert.equal(htmlUiLocaleFromPathname("/es/guides/foo"), "es");
assert.equal(htmlUiLocaleFromPathname("/fr"), "fr");
assert.equal(htmlUiLocaleFromPathname("/ru/finland"), "ru");
assert.equal(htmlUiLocaleFromPathname("/"), "ru");

console.log("test-html-ui-locale: ok");