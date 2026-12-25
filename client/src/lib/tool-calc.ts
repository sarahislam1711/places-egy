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

// ---------- lease cost ----------

export interface LeaseInput {
  sqm: number;
  /** EGP per m² a month in year 1. */
  rent: number;
  service: number;
  years: number;
  /** Yearly increase in %, applied to the rent and the service charge. */
  increase: number;
  /** Months at the start with no rent (the service charge is still paid). */
  freeMonths: number;
}

export function leaseCost({ sqm, rent, service, years, increase, freeMonths }: LeaseInput) {
  const rows = Array.from({ length: years }, (_, i) => {
    const step = (1 + increase / 100) ** i;
    const monthly = sqm * (rent + service) * step;
    const free = i === 0 ? sqm * rent * Math.min(12, freeMonths) : 0;
    return { year: i + 1, monthly, total: monthly * 12 - free };
  });
  const total = rows.reduce((sum, r) => sum + r.total, 0);
  return { rows, total, average: total / (years * 12), saved: sqm * rent * Math.min(12, freeMonths) };
}

// ---------- fit-out ----------

/** EGP per m² by finish level (guides/office-fit-out-costs-cairo). */
export const FIT_OUT_LEVELS = {
  basic: { low: 3500, high: 5500 },
  mid: { low: 5500, high: 8500 },
  premium: { low: 8500, high: 12000 },
} as const;
export type FitOutLevel = keyof typeof FIT_OUT_LEVELS;
/** Share of the budget per item, in % (same guide). */
export const FIT_OUT_SHARES = { hvac: 18, partitions: 17, furniture: 17, flooring: 12, lighting: 10, it: 10, reception: 8, permits: 8 } as const;

export function fitOutCost(sqm: number, level: FitOutLevel, olderBuilding: boolean) {
  const base = times(FIT_OUT_LEVELS[level], sqm);
  // Older or smaller buildings cost 20–30% more; keep 10–15% aside; stripping it out later costs 25–35%.
  const cost = rounded(olderBuilding ? { low: base.low * 1.2, high: base.high * 1.3 } : base);
  const spare = rounded({ low: cost.low * 0.1, high: cost.high * 0.15 });
  return {
    cost,
    spare,
    budget: { low: cost.low + spare.low, high: cost.high + spare.high },
    removal: rounded({ low: cost.low * 0.25, high: cost.high * 0.35 }),
    share: (pct: number) => rounded({ low: (cost.low * pct) / 100, high: (cost.high * pct) / 100 }),
  };
}

// ---------- loans, buying and renting ----------

/** Equal monthly payment that clears a loan (`rate` = % a year). */
export function monthlyPayment(loan: number, rate: number, months: number): number {
  if (loan <= 0 || months <= 0) return 0;
  const i = rate / 1200;
  return i === 0 ? loan / months : (loan * i) / (1 - (1 + i) ** -months);
}

export function mortgage(price: number, downPct: number, rate: number, years: number) {
  const down = (price * downPct) / 100;
  const loan = price - down;
  const monthly = monthlyPayment(loan, rate, years * 12);
  const repaid = monthly * years * 12;
  return { down, loan, monthly, interest: repaid - loan, total: down + repaid };
}

/** Fixed assumptions of the buy or rent guide (guides/buy-vs-rent-office-cairo). */
export const BUY_RENT = { loanYears: 7, closing: 3.5, ownerCosts: 0.4, horizon: 15 };

export interface BuyRentInput {
  price: number;
  /** Rent a month for the same office. */
  rent: number;
  downPct: number;
  rate: number;
  /** % a year: rent (and the owner's running costs), office price, what your cash could earn. */
  rentGrowth: number;
  priceGrowth: number;
  cashReturn: number;
}

/**
 * Buying against renting, year by year. Service charges and fit-out are the
 * same either way, so they cancel out. `ahead` compares what the owner holds
 * (office minus loan) with the extra cash paid, had it been invested instead.
 */
export function buyOrRent(x: BuyRentInput) {
  const months = BUY_RENT.loanYears * 12;
  const down = (x.price * x.downPct) / 100;
  const pay = monthlyPayment(x.price - down, x.rate, months);
  const grow = (1 + x.cashReturn / 100) ** (1 / 12);
  let loan = x.price - down;
  let paidBuying = down + (x.price * BUY_RENT.closing) / 100;
  let paidRenting = 0;
  let invested = paidBuying;
  const rows = Array.from({ length: BUY_RENT.horizon }, (_, i) => {
    const step = (1 + x.rentGrowth / 100) ** i;
    for (let m = 0; m < 12; m++) {
      const owing = i * 12 + m < months;
      const buying = ((x.price * BUY_RENT.ownerCosts) / 1200) * step + (owing ? pay : 0);
      const renting = x.rent * step;
      invested = invested * grow + buying - renting;
      paidBuying += buying;
      paidRenting += renting;
      if (owing) loan = loan * (1 + x.rate / 1200) - pay;
    }
    const worth = x.price * (1 + x.priceGrowth / 100) ** (i + 1);
    return { year: i + 1, paidBuying, paidRenting, worth, loan: Math.max(0, loan), ahead: worth - Math.max(0, loan) - invested };
  });
  return { monthly: pay, rows, breakEven: rows.find((r) => r.ahead > 0)?.year ?? null };
}

// ---------- rental yield ----------

export function rentalYield(price: number, rent: number, emptyMonths: number, yearlyCosts: number) {
  const full = rent * 12;
  const income = rent * (12 - emptyMonths) - yearlyCosts;
  return {
    gross: price ? (full / price) * 100 : 0,
    net: price ? (income / price) * 100 : 0,
    income,
    payback: income > 0 ? price / income : null,
  };
}

// ---------- land and floor area ----------

/** m² in one of each unit. 1 feddan = 24 qirat, 1 qirat = 24 sahm. */
const FEDDAN = 4200.8333;
export const AREA_UNITS = {
  sqm: 1,
  feddan: FEDDAN,
  qirat: FEDDAN / 24,
  sahm: FEDDAN / 576,
  sqft: 0.09290304,
  acre: 4046.8564224,
  hectare: 10_000,
} as const;
export type AreaUnit = keyof typeof AREA_UNITS;
export const AREA_UNIT_KEYS = Object.keys(AREA_UNITS) as AreaUnit[];
export const convertArea = (amount: number, from: AreaUnit, to: AreaUnit) => (amount * AREA_UNITS[from]) / AREA_UNITS[to];

// ---------- input ----------

/** Like parseAmount, but keeps decimals: "22.5" and "٢٢٫٥". */
export function parseDecimal(text: string): number {
  const latin = text
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660))
    .replace(/٫/g, ".")
    .replace(/[^\d.]/g, "");
  const n = Number.parseFloat(latin);
  return Number.isFinite(n) ? n : 0;
}

/** Digits typed in either script, with or without separators, to a number. */
export function parseAmount(text: string): number {
  const latin = text
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660))
    .replace(/[^\d]/g, "")
    .slice(0, 12);
  return latin ? Number(latin) : 0;
}
