// Run: npm test. Free tools (24 Dec): the maths and the house rules on titles.
import test from "node:test";
import assert from "node:assert/strict";
import { FIT_OUT, FIT_OUT_LEVELS, FIT_OUT_SHARES, annualIncomeTax, buyOrRent, convertArea, fitOutCost, leaseCost, mortgage, officeBudget, officeSize, parseAmount, parseDecimal, rentalYield, salaryFromGross, salaryFromNet, saleTax, saleTaxDeadline } from "../client/src/lib/tool-calc";
import { TOOLS, TOOLS_HUB, TOOL_GROUPS, toolPath } from "../client/src/lib/tools";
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

test("buy or rent matches the buy or rent guide", () => {
  const guide = { price: 24e6, rent: 225e3, downPct: 40, rate: 22, rentGrowth: 8, priceGrowth: 7 };
  const at = (cashReturn: number, priceGrowth = 7) => buyOrRent({ ...guide, priceGrowth, cashReturn });
  near(at(0).monthly, 337_000, 500);
  near(at(0).rows[4].ahead, 11.8e6, 0.05e6);
  near(at(0).rows[4].loan, 6.5e6, 0.05e6);
  near(at(15).rows[4].ahead, -1.5e6, 0.06e6);
  assert.deepEqual([at(10), at(15), at(20), at(20, 12)].map((r) => r.breakEven), [3, 7, null, 4]);
  assert.equal(at(15).rows.length, 15);
});

test("lease, fit-out, mortgage and yield", () => {
  const l = leaseCost({ sqm: 200, rent: 900, service: 80, years: 5, increase: 10, freeMonths: 3 });
  assert.equal(l.rows[0].monthly, 196_000);
  assert.equal(l.rows[0].total, 196_000 * 12 - 540_000);
  near(l.rows[4].monthly, 286_963.6);
  assert.equal(leaseCost({ sqm: 100, rent: 500, service: 0, years: 1, increase: 10, freeMonths: 0 }).total, 600_000);

  const f = fitOutCost(180, "mid", false);
  assert.deepEqual(f.cost, { low: 990_000, high: 1_530_000 });
  assert.deepEqual(fitOutCost(100, "basic", true).cost, { low: 420_000, high: 715_000 });
  assert.equal(FIT_OUT_LEVELS.basic.low, FIT_OUT.low);
  assert.equal(FIT_OUT_LEVELS.premium.high, FIT_OUT.high);
  assert.equal(Object.values(FIT_OUT_SHARES).reduce((a, b) => a + b, 0), 100);

  const m = mortgage(10e6, 40, 22, 7);
  assert.equal(m.loan, 6e6);
  near(m.monthly, 140_555.66);
  near(mortgage(12e5, 0, 0, 10).monthly, 10_000); // no interest

  const y = rentalYield(10e6, 75_000, 1, 60_000);
  near(y.gross, 9);
  near(y.net, 7.65);
  assert.equal(rentalYield(10e6, 1_000, 1, 60_000).payback, null);
});

test("feddan, qirat and sahm", () => {
  near(convertArea(1, "feddan", "sqm"), 4_200.83);
  near(convertArea(1, "qirat", "sqm"), 175.03);
  near(convertArea(1, "sahm", "sqm"), 7.29);
  near(convertArea(1, "feddan", "sahm"), 576);
  near(convertArea(1, "hectare", "feddan"), 2.38);
  near(convertArea(1_000, "sqft", "sqm"), 92.9);
  assert.equal(parseDecimal("22.5"), 22.5);
  assert.equal(parseDecimal("٢٢٫٥"), 22.5);
  assert.equal(parseDecimal("1,250.5"), 1250.5);
  assert.equal(parseDecimal("."), 0);
});

test("every tool is on the hub and points to two others", () => {
  assert.equal(new Set(TOOLS.map((t) => t.id)).size, TOOLS.length);
  for (const t of TOOLS) {
    assert.ok(TOOL_GROUPS.some((g) => g.id === t.group), t.slug);
    assert.ok(t.next.length === 2 && !t.next.includes(t.slug), t.slug);
    // the lead form accepts a result lead without an e-mail only in this shape
    assert.match(`${t.id}_result`, /^tool_[a-z_]+_result$/);
  }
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
