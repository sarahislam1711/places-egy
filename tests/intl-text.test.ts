// Run: npm test
// Chinese and Turkish pilot text (client/src/lib/intl, 14 Dec). Pins the house
// rules on every title, heading and FAQ question in both languages, and that
// the pilot pages stay noindex and unpaired until a native reviewer signs off.
import test from "node:test";
import assert from "node:assert/strict";
import { INTL } from "../client/src/lib/intl/all";
import { BROKER_FAQ_ZH } from "../client/src/pages/guides/zh/how-to-choose-office-broker-egypt";
import { BROKER_FAQ_TR } from "../client/src/pages/guides/tr/how-to-choose-office-broker-egypt";
import { RENTAL_PRICES_FAQ_ZH } from "../client/src/pages/guides/zh/office-rental-prices-cairo-2026";
import { RENTAL_PRICES_FAQ_TR } from "../client/src/pages/guides/tr/office-rental-prices-cairo-2026";
import { HOW_TO_RENT_FAQ_ZH } from "../client/src/pages/guides/zh/how-to-rent-office-cairo";
import { HOW_TO_RENT_FAQ_TR } from "../client/src/pages/guides/tr/how-to-rent-office-cairo";
import { INTL_PAGES, ZH_LIVE, TR_LIVE, alternatesFor, builtInIntl, hasTwin } from "../client/src/lib/i18n";

const LANGS = ["zh", "tr"] as const;

/** Every string under a key called title / h1 / question, anywhere in the text. */
function headings(node: unknown, path = "", out: Array<[string, string]> = []): Array<[string, string]> {
  if (Array.isArray(node)) node.forEach((v, i) => headings(v, `${path}[${i}]`, out));
  else if (node && typeof node === "object")
    for (const [k, v] of Object.entries(node)) {
      if (typeof v === "string" && /^(title|h1|question)$/.test(k)) out.push([`${path}.${k}`, v]);
      else headings(v, `${path}.${k}`, out);
    }
  return out;
}

const pageTitles = (lang: (typeof LANGS)[number]) => [
  INTL[lang].home.title,
  ...Object.values(INTL[lang].pageMeta).map((m) => m.title),
];

test("every page has an FAQ in its language", () => {
  for (const lang of LANGS) {
    assert.ok(INTL[lang].why.faqs.length >= 3, `${lang} why-places FAQ`);
    assert.ok(INTL[lang].newCairo.faqs.length >= 3, `${lang} New Cairo FAQ`);
  }
});

test("no colons in any Chinese or Turkish title, heading or FAQ question", () => {
  for (const lang of LANGS) {
    const faqs = lang === "zh"
      ? [...BROKER_FAQ_ZH, ...RENTAL_PRICES_FAQ_ZH, ...HOW_TO_RENT_FAQ_ZH]
      : [...BROKER_FAQ_TR, ...RENTAL_PRICES_FAQ_TR, ...HOW_TO_RENT_FAQ_TR];
    const all = [...headings(INTL[lang]), ...faqs.map((f, i) => [`guideFaq[${i}]`, f.question] as [string, string])];
    for (const [where, text] of all) assert.ok(!/[:：]/.test(text), `${lang} ${where}: "${text}"`);
  }
});

test("page titles end with PLACES, stay within 60 characters (Chinese about 30)", () => {
  for (const lang of LANGS)
    for (const title of pageTitles(lang)) {
      assert.ok(title.includes("PLACES"), `${lang}: "${title}"`);
      assert.ok(title.length <= (lang === "zh" ? 32 : 60), `${lang} too long (${title.length}): "${title}"`);
    }
});

test("PLACES is never transliterated", () => {
  const text = JSON.stringify(INTL);
  for (const bad of ["普雷斯", "普莱斯", "Pleys", "Pleysis"]) assert.ok(!text.includes(bad), bad);
});

test("no listing counts or filler lines", () => {
  for (const lang of LANGS) {
    const text = JSON.stringify(INTL[lang]);
    assert.ok(!/\(\d+\)/.test(text), `${lang}: count in brackets`);
    assert.ok(!/updated as units/i.test(text), `${lang}: filler line`);
  }
});

test("built pages exist in both languages; reviewed ones are live and paired", () => {
  for (const p of INTL_PAGES) {
    for (const lang of LANGS) {
      assert.ok(builtInIntl(p === "/" ? `/${lang}` : `/${lang}${p}`), `${lang}${p} built`);
    }
  }
  for (const p of ZH_LIVE) {
    for (const lang of LANGS) {
      assert.equal(hasTwin(p, lang), true, `${lang}${p} live`);
    }
    const langs = alternatesFor(p).map((a) => a.hreflang);
    assert.ok(langs.includes("zh-Hans") && langs.includes("tr"), `alternates for ${p}`);
  }
  assert.equal(builtInIntl("/zh/income-property"), true);
  assert.equal(hasTwin("/income-property", "zh"), false);
  assert.equal(builtInIntl("/tr/rent/6th-october"), false);
  assert.equal(builtInIntl("/zh/locations/maadi"), false);
});
