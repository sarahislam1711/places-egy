// Run: npm test. Free tools (24 Dec): the maths and the house rules on titles.
import test from "node:test";
import assert from "node:assert/strict";
import { annualIncomeTax, officeBudget, officeSize, parseAmount, salaryFromGross, salaryFromNet, saleTax, saleTaxDeadline } from "../client/src/lib/tool-calc";
import { TOOLS, TOOLS_HUB, toolPath } from "../client/src/lib/tools";
import { AR_PAGE_META, STATIC_PAGE_META } from "../client/src/lib/page-meta";
import { hasArabicTwin } from "../client/src/lib/i18n";

const near = (a: number, b: number, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);

test("office size follows the size guide", () => {
  assert.equal(officeSize(20, "open", 5), 180);
  assert.equal(officeSize(20, "private", 5), 260);
  assert.equal(officeSize(20, "open", 4), 155); // 15% less, to the nearest 5
  assert.equal(officeSize(1, "open", 1), 20);
});

test("office budget adds service charges to the rent", () => {
  const b = officeBudget(180, "new-cairo");
  assert.deepEqual(b.rent, { low: 126_000, high: 252_000 });
  assert.deepEqual(b.monthly, { low: 133_000, high: 274_000 });
  assert.deepEqual(b.fitOut, { low: 630_000, high: 2_160_000 });
});

test("income tax bands", () => {
  near(annualIncomeTax(40_000), 0);
  near(annualIncomeTax(86_800), 7_110);
  near(annualIncomeTax(108_160), 11_382);
  near(annualIncomeTax(600_000), 1_500 + 2_250 + 26_000 + 45_000 + 50_000);
  near(annualIncomeTax(650_000), 5_500 + 2_250 + 26_000 + 45_000 + 62_500); // no 0% band
  near(annualIncomeTax(750_000), 10_500 + 26_000 + 45_000 + 87_500);
  near(annualIncomeTax(850_000), 40_000 + 45_000 + 112_500);
  near(annualIncomeTax(1_000_000), 90_000 + 150_000);
  near(annualIncomeTax(1_300_000), 300_000 + 27_500);
});

test("salary, both directions", () => {
  const s = salaryFromGross(10_000, 2026);
  near(s.insurance, 1_100);
  near(s.tax, 592.5);
  near(s.net, 8_302.5);
  near(s.employerCost, 11_875);
  near(salaryFromGross(50_000, 2026).insurance, 1_837); // capped at 16,700
  near(salaryFromGross(50_000, 2027).insurance, 2_219.5); // capped at 19,300
  for (const year of [2026, 2027] as const)
    for (const net of [5_000, 8_302.5, 30_000, 45_000, 60_000, 90_000, 200_000]) near(salaryFromNet(net, year).net, net, 0.5);
});

test("sale tax and deadline", () => {
  assert.equal(saleTax(10_000_000), 250_000);
  assert.equal(saleTaxDeadline("2026-12-24"), "2027-02-22");
  assert.equal(saleTaxDeadline(""), null);
});

test("amounts typed in either script", () => {
  assert.equal(parseAmount("25,000"), 25_000);
  assert.equal(parseAmount("٢٥٬٠٠٠"), 25_000);
  assert.equal(parseAmount("abc"), 0);
});

test("titles and headings: no colons, 60 characters or fewer, PLACES in Latin; both languages wired", () => {
  const texts = [TOOLS_HUB.en, TOOLS_HUB.ar, ...TOOLS.flatMap((t) => [t.en, t.ar])];
  for (const x of texts) {
    assert.ok(!/[:：]/.test(x.metaTitle + x.h1 + x.name), x.metaTitle);
    assert.ok(x.metaTitle.length <= 60 && x.metaTitle.endsWith("| PLACES"), `${x.metaTitle.length} ${x.metaTitle}`);
    assert.ok(x.description.length <= 160, `${x.description.length} ${x.description}`);
  }
  for (const f of TOOLS.flatMap((t) => [...t.en.faqs, ...t.ar.faqs])) assert.ok(!/:/.test(f.question), f.question);
  for (const p of ["/tools", ...TOOLS.map((t) => toolPath(t.slug))]) {
    assert.ok(p in STATIC_PAGE_META, p);
    assert.ok(`/ar${p}` in AR_PAGE_META, `/ar${p}`);
    assert.ok(hasArabicTwin(p), p);
  }
});
