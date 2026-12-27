import test from "node:test";
import assert from "node:assert/strict";
import { PROJECT_NOTES, isolateNames } from "../client/src/lib/project-notes";
import { projectMarketFacts, type MarketRow } from "../client/src/lib/project-market";
import { projectBySlug } from "../client/src/lib/project-pages";
import { projectPageCopy } from "../client/src/lib/project-page-copy";

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

test("every note belongs to a real project and has full text in both languages", () => {
  for (const [slug, note] of Object.entries(PROJECT_NOTES)) {
    assert.ok(projectBySlug(slug), `unknown project ${slug}`);
    for (const lang of ["en", "ar"] as const) {
      const { about, suits, ask } = note[lang];
      assert.ok(about && suits && ask, `${slug} ${lang} has an empty part`);
      assert.ok(words(`${about} ${suits} ${ask}`) >= 100, `${slug} ${lang} is too short`);
    }
  }
});

test("notes follow the copy rules", () => {
  for (const [slug, note] of Object.entries(PROJECT_NOTES)) {
    const ar = Object.values(note.ar).join(" ");
    const en = Object.values(note.en).join(" ");
    assert.doesNotMatch(ar, /بلاسز|ريسيل|سمسار|(^|\s)مش(\s|$)|—/, slug);
    assert.doesNotMatch(en, /—|\blandmark\b|\bprestigious\b|\bstate-of-the-art\b|updated as/i, slug);
    // No listing counts, in either language.
    assert.doesNotMatch(en, /\b\d+ (offices|units|listings) (available|listed)/i, slug);
    assert.doesNotMatch(ar, /\d+ (مكتبًا|وحدة) (متاح|معروض)/, slug);
  }
});

test("no two projects share a paragraph", () => {
  const seen = new Map<string, string>();
  for (const [slug, note] of Object.entries(PROJECT_NOTES))
    for (const p of [...Object.values(note.en), ...Object.values(note.ar)]) {
      assert.equal(seen.get(p), undefined, `${slug} repeats ${seen.get(p)}`);
      seen.set(p, slug);
    }
});

const row = (over: Partial<MarketRow>): MarketRow => ({ project: "Business Plus", location: "New Cairo", transaction_type: "rent", currency: "EGP", rental_status: "available", area_sqm: 100, price: 120000, ...over });

test("sizes and rents come from the offices available now", () => {
  const bp = projectBySlug("business-plus")!;
  const rows = [row({ area_sqm: 50, price: 50000 }), row({}), row({ area_sqm: 200, price: 280000 }), row({ area_sqm: 9000, price: 1, rental_status: "rented" }), row({ currency: "USD", price: 2000 })];
  const en = projectMarketFacts(bp, rows, "en").join(" ");
  assert.match(en, /measure 50 to 200 m²/);
  assert.doesNotMatch(en, /9,000/);
  assert.match(en, /USD 20 per m²/);
  assert.match(projectMarketFacts(bp, rows, "ar").join(" "), /بين 50 و200 م²/);
  assert.deepEqual(projectMarketFacts(bp, [], "en"), []);
});

test("headings have no colons", () => {
  for (const slug of Object.keys(PROJECT_NOTES))
    for (const lang of ["en", "ar"] as const)
      for (const h of Object.values(projectPageCopy(projectBySlug(slug)!, [], lang).notes)) assert.doesNotMatch(h, /:/);
});

test("names keep their number in Arabic text, and the full stop stays outside", () => {
  assert.equal(isolateNames("قرب District 5، أو Park St. West."), "قرب \u2068District 5\u2069، أو \u2068Park St. West\u2069.");
  assert.equal(isolateNames("مساحته 100 م²"), "مساحته 100 م²");
});
