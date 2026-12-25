// The maths behind the free tools (/tools, 24 Dec). Pure functions, tested in
// tests/tools.test.ts. No "@/" imports. Every figure here must match the
// guides (size guide, rental prices guide, fit-out guide).

// ---------- office space and budget ----------

export type Layout = "open" | "mixed" | "private";
/** m² per person, everything included (guides/office-size-guide). */
export const SQM_PER_PERSON: Record<Layout, number> = { open: 9, mixed: 11, private: 13 };

/** Hybrid saving, from the size guide: 1–2 days at home about 15%, more about 30%. */
export function hybridFactor(daysInOffice: number): number {
  return daysInOffice >= 5 ? 1 : daysInOffice >= 3 ? 0.85 : 0.7;
}

export function officeSize(people: number, layout: Layout, daysInOffice: number): number {
  const m2 = Math.max(1, Math.round(people)) * SQM_PER_PERSON[layout] * hybridFactor(daysInOffice);
  return Math.max(20, Math.round(m2 / 5) * 5);
}

/** Asking rent, EGP per m² a month (guides/office-rental-prices-cairo-2026). `name` = listings.location. */
export const RENT_RANGES = {
  "new-cairo": { name: "New Cairo", low: 700, high: 1400 },
  "sheikh-zayed": { name: "Sheikh Zayed", low: 500, high: 1100 },
  "6th-october": { name: "6th October", low: 350, high: 750 },
  maadi: { name: "Maadi", low: 400, high: 900 },
  sheraton: { name: "Sheraton", low: 300, high: 650 },
  "downtown-cairo": { name: "Downtown Cairo", low: 200, high: 550 },
} as const;
export type AreaSlug = keyof typeof RENT_RANGES;
export const AREA_SLUGS = Object.keys(RENT_RANGES) as AreaSlug[];

export const SERVICE_CHARGE = { low: 40, high: 120 };
export const FIT_OUT = { low: 3500, high: 12000 };

export type Range = { low: number; high: number };
const times = (r: Range, n: number): Range => ({ low: r.low * n, high: r.high * n });
/** To the nearest thousand, before adding up, so the lines shown match their total. */
const rounded = (r: Range): Range => ({ low: Math.round(r.low / 1000) * 1000, high: Math.round(r.high / 1000) * 1000 });

export function officeBudget(sqm: number, area: AreaSlug) {
  const rent = rounded(times(RENT_RANGES[area], sqm));
  const service = rounded(times(SERVICE_CHARGE, sqm));
  const monthly = { low: rent.low + service.low, high: rent.high + service.high };
  return { rent, service, monthly, yearly: times(monthly, 12), fitOut: rounded(times(FIT_OUT, sqm)) };
}

// ---------- salary ----------

export type RateYear = 2026 | 2027;
/**
 * Social insurance per year (Law 148/2019). 2027: limits and the extra point
 * on the pension share (half employee, half employer) announced by the
 * National Organization for Social Insurance on 22 Dec 2026.
 */
export const INSURANCE: Record<RateYear, { min: number; max: number; employee: number; employer: number }> = {
  2026: { min: 2700, max: 16700, employee: 0.11, employer: 0.1875 },
  2027: { min: 3200, max: 19300, employee: 0.115, employer: 0.1925 },
};
export const PERSONAL_EXEMPTION = 20_000;
export const MARTYRS_FUND = 0.0005;

/** Annual taxable income: upper limit of each band and its rate. */
export const TAX_BANDS: ReadonlyArray<readonly [number, number]> = [
  [40_000, 0],
  [55_000, 0.1],
  [70_000, 0.15],
  [200_000, 0.2],
  [400_000, 0.225],
  [1_200_000, 0.25],
  [Infinity, 0.275],
];
/** Above each of these, one more of the lowest bands no longer applies. */
const LOST_BANDS = [600_000, 700_000, 800_000, 900_000, 1_200_000];

export function annualIncomeTax(taxable: number): number {
  const lost = LOST_BANDS.filter((t) => taxable > t).length;
  let tax = 0;
  let from = 0;
  for (const [upTo, rate] of TAX_BANDS.slice(lost)) {
    if (taxable <= from) break;
    tax += (Math.min(taxable, upTo) - from) * rate;
    from = upTo;
  }
  return tax;
}

export function salaryFromGross(gross: number, year: RateYear) {
  const r = INSURANCE[year];
  const insured = Math.min(Math.max(gross, r.min), r.max);
  const insurance = insured * r.employee;
  const martyrs = gross * MARTYRS_FUND;
  const taxable = Math.max(0, (gross - insurance) * 12 - PERSONAL_EXEMPTION);
  const tax = annualIncomeTax(taxable) / 12;
  const employerInsurance = insured * r.employer;
  return {
    gross, insured, insurance, martyrs, tax, employerInsurance,
    net: gross - insurance - martyrs - tax,
    employerCost: gross + employerInsurance,
  };
}

/** The gross salary that leaves `net` in hand (searched, as tax is in steps). */
export function salaryFromNet(net: number, year: RateYear) {
  let lo = 0;
  let hi = net * 2 + 20_000;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (salaryFromGross(mid, year).net < net) lo = mid;
    else hi = mid;
  }
  return salaryFromGross(hi, year);
}

export const rateYearFor = (d: Date): RateYear => (d.getFullYear() >= 2027 ? 2027 : 2026);

// ---------- property sale tax ----------

export const SALE_TAX_RATE = 0.025;
export const SALE_TAX_DAYS = 60;

export const saleTax = (price: number) => price * SALE_TAX_RATE;

/** Last day to pay: 60 days after the contract date ("2026-12-24" in and out). */
export function saleTaxDeadline(isoDate: string): string | null {
  const d = new Date(`${isoDate}T00:00:00Z`);
  if (!isoDate || Number.isNaN(d.getTime())) return null;
  d.setUTCDate(d.getUTCDate() + SALE_TAX_DAYS);
  return d.toISOString().slice(0, 10);
}

// ---------- input ----------

/** Digits typed in either script, with or without separators, to a number. */
export function parseAmount(text: string): number {
  const latin = text
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660))
    .replace(/[^\d]/g, "")
    .slice(0, 12);
  return latin ? Number(latin) : 0;
}
