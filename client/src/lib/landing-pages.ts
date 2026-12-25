// Search landing pages: /rent/{location}, /buy/{location}, /income-property/{location}.
// Each page targets one query ("offices for rent in New Cairo" and its
// variations). Copy is built from the live listings, so numbers stay true.
// Shared by the server render (server/seo/render.ts) and the React page, so
// keep this file free of "@/" imports.
import { LOCATION_CONTENT } from "./location-content";
import { projectOfListing, projectPath } from "./project-pages";

/** A page only exists while it has at least this many available units. */
export const LANDING_MIN_UNITS = 8;

export type DealSlug = "rent" | "buy" | "income-property";
type Tx = "rent" | "sale" | "income-property";

export interface Deal {
  slug: DealSlug;
  tx: Tx;
  /** H1 / main keyword, e.g. "Offices for Rent in New Cairo" */
  heading: (loc: string) => string;
  /** Same with the place phrase given whole: "Offices for Rent on 90th Street, New Cairo" */
  headingAt: (at: string) => string;
  /** Variation used in subheadings, e.g. "office space for rent in New Cairo" */
  variant: (loc: string) => string;
  /** Short label for cross-links, e.g. "for rent" */
  label: string;
}

export const DEALS: Record<DealSlug, Deal> = {
  rent: {
    slug: "rent",
    tx: "rent",
    heading: (loc) => `Offices for Rent in ${loc}`,
    headingAt: (at) => `Offices for Rent ${at}`,
    variant: (loc) => `office space for rent in ${loc}`,
    label: "for rent",
  },
  buy: {
    slug: "buy",
    tx: "sale",
    heading: (loc) => `Offices for Sale in ${loc}`,
    headingAt: (at) => `Offices for Sale ${at}`,
    variant: (loc) => `office space for sale in ${loc}`,
    label: "for sale",
  },
  "income-property": {
    slug: "income-property",
    tx: "income-property",
    heading: (loc) => `Income Properties for Sale in ${loc}`,
    headingAt: (at) => `Income Properties for Sale ${at}`,
    variant: (loc) => `leased office space for sale in ${loc}`,
    label: "as income properties",
  },
};
export const DEAL_SLUGS = Object.keys(DEALS) as DealSlug[];

export interface LandingLocation {
  slug: string;
  name: string;
  /** Where in the area the offices are, using the names searchers use. */
  within: string | null;
  /** Street pages (6 Dec): the area they sit in ("new-cairo"). */
  parent?: string;
  /** Street pages: the place phrase in sentences ("on 90th Street") and in headings ("on 90th Street, New Cairo"). */
  at?: string;
  headingAt?: string;
  /** Street pages: which listings belong (area pages match on `location`). */
  match?: (l: LandingListing) => boolean;
}

const WITHIN: Record<string, string> = {
  "new-cairo": "the Fifth Settlement (Tagamoa) and along 90th Street",
};

export const LANDING_LOCATIONS: LandingLocation[] = Object.values(LOCATION_CONTENT).map((l) => ({
  slug: l.slug,
  name: l.displayName,
  within: WITHIN[l.slug] ?? null,
}));

// ---------- street pages (6 Dec): /rent/90th-street … ----------
// Same template as the area pages, for the streets people search by name
// (مكتب للإيجار شارع التسعين). A listing is on 90th Street when its project's
// address says so ("New Cairo · South 90 Street"); listings with no known
// project fall back to the area typed on the listing ("North 90th").
const NINETY = /\b(north|south)?\s*90(th)?\b|التسعين|north90|south90/i;

/** Where a New Cairo listing sits on 90th Street: "north", "south", "unknown" (on it, side not given) or null. */
export function ninetySide(l: Pick<LandingListing, "project" | "location" | "location_area">): "north" | "south" | "unknown" | null {
  if (l.location !== "New Cairo") return null;
  const p = projectOfListing(l);
  // A project with a street in its address decides; otherwise the listing's own area field.
  const where = p && p.location.includes("·") ? p.location : (l.location_area ?? "");
  if (!NINETY.test(where) && !/90 Street/.test(where)) return null;
  if (/north|الشمالي/i.test(where)) return "north";
  if (/south|الجنوبي/i.test(where)) return "south";
  return "unknown";
}
export const on90thStreet = (l: LandingListing) => ninetySide(l) !== null;

export const STREET_LANDINGS: LandingLocation[] = [
  {
    slug: "90th-street",
    name: "90th Street",
    parent: "new-cairo",
    at: "on 90th Street",
    headingAt: "on 90th Street, New Cairo",
    within: "North and South, in New Cairo's Fifth Settlement",
    match: on90thStreet,
  },
];

/** Area pages and street pages. */
export const ALL_LANDINGS: LandingLocation[] = [...LANDING_LOCATIONS, ...STREET_LANDINGS];
export const findLanding = (slug: string | undefined) => ALL_LANDINGS.find((l) => l.slug === slug);

/** "Offices for Rent in New Cairo" / "Offices for Rent on 90th Street, New Cairo" */
export const landingHeading = (deal: DealSlug, loc: LandingLocation) =>
  loc.headingAt ? DEALS[deal].headingAt(loc.headingAt) : DEALS[deal].heading(loc.name);

export const landingPath = (deal: DealSlug, locSlug: string) => `/${deal}/${locSlug}`;

/** The fields the copy and eligibility need. */
export interface LandingListing {
  id: number;
  title?: string | null;
  price?: number | null;
  currency?: string | null;
  area_sqm?: number | null;
  project?: string | null;
  furnishing?: string | null;
  location?: string | null;
  location_area?: string | null;
  transaction_type?: string | null;
  rental_status?: string | null;
}

export function landingRows<T extends LandingListing>(all: T[], deal: DealSlug, loc: string | LandingLocation): T[] {
  const inPlace = typeof loc === "string" ? (l: T) => l.location === loc : loc.match ?? ((l: T) => l.location === loc.name);
  return all.filter((l) => l.transaction_type === DEALS[deal].tx && l.rental_status !== "rented" && inPlace(l));
}

/** Pages that currently have enough stock, biggest first. */
export function eligibleLandingPages(all: LandingListing[]): Array<{ deal: DealSlug; loc: LandingLocation; count: number; path: string }> {
  const out: Array<{ deal: DealSlug; loc: LandingLocation; count: number; path: string }> = [];
  for (const loc of ALL_LANDINGS) {
    for (const deal of DEAL_SLUGS) {
      const count = landingRows(all, deal, loc).length;
      if (count >= LANDING_MIN_UNITS) out.push({ deal, loc, count, path: landingPath(deal, loc.slug) });
    }
  }
  return out.sort((a, b) => b.count - a.count);
}

// ---------- stats from live data ----------

const quantile = (sorted: number[], q: number) => {
  if (!sorted.length) return 0;
  const i = (sorted.length - 1) * q;
  const lo = Math.floor(i);
  return sorted[lo] + (sorted[Math.min(lo + 1, sorted.length - 1)] - sorted[lo]) * (i - lo);
};
export const roundNice = (n: number) => {
  const step = n >= 1_000_000 ? 100_000 : n >= 100_000 ? 10_000 : n >= 10_000 ? 1_000 : n >= 1_000 ? 50 : 10;
  return Math.round(n / step) * step;
};
export const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
export const fmtMoney = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M` : fmt(roundNice(n));

const CONDITION_LABELS: Record<string, string> = {
  "core-shell": "core & shell",
  "semi-finished": "semi-finished",
  finished: "finished",
  "fully-finished": "fully finished",
  furnished: "furnished",
  serviced: "serviced",
};

const titleCase = (s: string) => s.replace(/\b([a-z])/g, (m) => m.toUpperCase());

export interface LandingStats {
  count: number;
  areaMin: number;
  areaMax: number;
  /** EGP-priced units only: per m² (monthly for rent), 25th / 50th / 75th percentile */
  perSqm: [number, number, number] | null;
  /** EGP-priced units only: total (monthly for rent), 25th / 75th percentile */
  total: [number, number] | null;
  egpCount: number;
  usdCount: number;
  projects: string[];
  conditions: Array<[string, number]>;
  sizeBands: Array<[string, number]>;
  /** 90th Street listings only: projects with the most units on each side. */
  sides: { north: string[]; south: string[] };
}

export function landingStats(rows: LandingListing[], locName: string): LandingStats {
  const areas = rows.map((r) => Number(r.area_sqm) || 0).filter((a) => a > 0).sort((a, b) => a - b);
  const egp = rows.filter((r) => (r.currency ?? "EGP") !== "USD" && Number(r.price) > 0);
  const perSqm = egp
    .filter((r) => Number(r.area_sqm) > 0)
    .map((r) => Number(r.price) / Number(r.area_sqm))
    .sort((a, b) => a - b);
  const totals = egp.map((r) => Number(r.price)).sort((a, b) => a - b);

  const locNames = new Set(LANDING_LOCATIONS.map((l) => l.name.toLowerCase()));
  const projectCounts = new Map<string, { name: string; n: number }>();
  for (const r of rows) {
    const raw = (r.project ?? "").trim();
    const key = raw.toLowerCase();
    if (!raw || locNames.has(key) || key === locName.toLowerCase()) continue;
    // Prefer a spelling someone capitalised; short lowercase names are acronyms ("cfc" -> "CFC").
    const display = /[A-Z]/.test(raw) ? raw : raw.length <= 4 ? raw.toUpperCase() : titleCase(raw);
    const cur = projectCounts.get(key) ?? { name: display, n: 0 };
    if (!/[A-Z]/.test(cur.name.slice(1)) && /[A-Z]/.test(raw)) cur.name = raw;
    cur.n++;
    projectCounts.set(key, cur);
  }
  const projects = Array.from(projectCounts.values()).filter((p) => p.n >= 2).sort((a, b) => b.n - a.n).slice(0, 6).map((p) => p.name);

  const condCounts = new Map<string, number>();
  for (const r of rows) {
    const label = r.furnishing ? CONDITION_LABELS[r.furnishing] : undefined;
    if (label) condCounts.set(label, (condCounts.get(label) ?? 0) + 1);
  }
  const bands: Array<[string, (a: number) => boolean]> = [
    ["under 100 m²", (a) => a < 100],
    ["100–300 m²", (a) => a >= 100 && a < 300],
    ["300–1,000 m²", (a) => a >= 300 && a < 1000],
    ["1,000 m² and above", (a) => a >= 1000],
  ];

  return {
    count: rows.length,
    areaMin: areas[0] ?? 0,
    areaMax: areas[areas.length - 1] ?? 0,
    perSqm: perSqm.length >= 3 ? [quantile(perSqm, 0.25), quantile(perSqm, 0.5), quantile(perSqm, 0.75)] : null,
    total: totals.length >= 3 ? [quantile(totals, 0.25), quantile(totals, 0.75)] : null,
    egpCount: egp.length,
    usdCount: rows.filter((r) => r.currency === "USD").length,
    projects,
    conditions: Array.from(condCounts).sort((a, b) => b[1] - a[1]),
    sizeBands: bands.map(([label, test]) => [label, areas.filter(test).length] as [string, number]).filter(([, n]) => n > 0),
    sides: {
      north: topProjects(rows.filter((r) => ninetySide(r) === "north")),
      south: topProjects(rows.filter((r) => ninetySide(r) === "south")),
    },
  };
}

/** Up to 3 project names with 2+ units, biggest first (for the 90th Street sides). */
function topProjects(rows: LandingListing[]): string[] {
  const m = new Map<string, number>();
  for (const r of rows) {
    const name = projectOfListing(r)?.name;
    if (name) m.set(name, (m.get(name) ?? 0) + 1);
  }
  return Array.from(m).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n]) => n);
}

// ---------- copy ----------

export interface LandingCopy {
  title: string;
  description: string;
  h1: string;
  intro: string[];
  listHeading: string;
  faqs: Array<{ question: string; answer: string }>;
}

const list = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

/** Page title: no listing counts (29 Nov: counts change daily and go stale). */
function landingTitle(h1: string): string {
  // Every title carries the office keyword and stays under 60 characters.
  // 22 Dec: "— Prices and Units" when it fits, a reason to click for the
  // price searches these pages show up for.
  const core = h1.replace(/^Income Properties for Sale/, "Income-Generating Offices");
  const long = `${core} — Prices and Units | PLACES`;
  return long.length <= 60 ? long : `${core} | PLACES`;
}

/** Meta description that fits Google's ~155-character snippet: sizes, typical price, next step (no listing counts). */
function landingDescription(dealSlug: DealSlug, at: string, s: LandingStats): string {
  const rent = DEALS[dealSlug].tx === "rent";
  const what = dealSlug === "income-property" ? "Leased offices for sale" : rent ? "Offices for rent" : "Offices for sale";
  const sizes = s.areaMin && s.areaMax ? `, ${fmt(s.areaMin)}–${fmt(s.areaMax)} m²` : "";
  const price = s.perSqm
    ? rent
      ? ` Typical rent EGP ${fmt(roundNice(s.perSqm[0]))}–${fmt(roundNice(s.perSqm[2]))} per m² a month.`
      : ` Typical price EGP ${fmtMoney(s.perSqm[0])}–${fmtMoney(s.perSqm[2])} per m².`
    : "";
  const next = rent ? " Free tenant representation: book a viewing." : " Compare units and book a viewing.";
  const options = [
    `${what} ${at}${sizes}.${price}${next}`,
    `${what} ${at}${sizes}.${price}`,
    `${what} ${at}.${price}`,
  ];
  return options.find((o) => o.length <= 155) ?? options[options.length - 1].slice(0, 155);
}

export interface LandingProject {
  name: string;
  count: number;
  /** Median EGP price per m² (monthly for rent); null with fewer than 3 EGP-priced units. */
  median: number | null;
  /** English path of the project's own page (/projects/{slug}) when it has one (20 Dec). */
  page: string | null;
  /** The `location` of its first listing ("New Cairo"), for a fallback photo on the Cairo hubs. */
  location: string | null;
}

/** Projects with at least 2 available units on a landing page, biggest first (location names excluded). */
export function landingProjects(rows: LandingListing[], locName: string, limit = 8): LandingProject[] {
  const locNames = new Set(LANDING_LOCATIONS.map((l) => l.name.toLowerCase()));
  const groups = new Map<string, { name: string; rows: LandingListing[] }>();
  for (const r of rows) {
    const raw = (r.project ?? "").trim();
    const key = raw.toLowerCase();
    if (!raw || locNames.has(key) || key === locName.toLowerCase()) continue;
    const display = /[A-Z]/.test(raw) ? raw : raw.length <= 4 ? raw.toUpperCase() : titleCase(raw);
    const g = groups.get(key) ?? { name: display, rows: [] };
    g.rows.push(r);
    groups.set(key, g);
  }
  return Array.from(groups.values())
    .filter((g) => g.rows.length >= 2)
    .sort((a, b) => b.rows.length - a.rows.length)
    .slice(0, limit)
    .map((g) => {
      const per = g.rows
        .filter((r) => (r.currency ?? "EGP") !== "USD" && Number(r.price) > 0 && Number(r.area_sqm) > 0)
        .map((r) => Number(r.price) / Number(r.area_sqm))
        .sort((a, b) => a - b);
      const proj = projectOfListing(g.rows[0]);
      return { name: g.name, count: g.rows.length, median: per.length >= 3 ? quantile(per, 0.5) : null, page: proj ? projectPath(proj) : null, location: g.rows[0].location ?? null };
    });
}

/** Just the rounded figure, "EGP 1,300" / "EGP 190,000", for compact tiles. */
export function medianFigure(dealSlug: DealSlug, median: number): string {
  return DEALS[dealSlug].tx === "rent" ? `EGP ${fmt(roundNice(median))}` : `EGP ${fmtMoney(median)}`;
}

/** "median EGP 1,300 per m² a month" / "median EGP 190,000 per m²" */
export function medianLabel(dealSlug: DealSlug, median: number): string {
  return DEALS[dealSlug].tx === "rent" ? `median EGP ${fmt(roundNice(median))} per m² a month` : `median EGP ${fmtMoney(median)} per m²`;
}

export function landingCopy(dealSlug: DealSlug, loc: LandingLocation, s: LandingStats): LandingCopy {
  const deal = DEALS[dealSlug];
  const h1 = landingHeading(dealSlug, loc);
  const at = loc.at ?? `in ${loc.name}`;
  const rent = deal.tx === "rent";
  const perUnit = rent ? "per m² per month" : "per m²";
  const where = loc.within ? (loc.parent ? `, ${loc.within}` : `, in ${loc.within}`) : "";
  const sizes = s.areaMin && s.areaMax ? `from ${fmt(s.areaMin)} to ${fmt(s.areaMax)} m²` : "in a range of sizes";
  const kind = dealSlug === "income-property" ? "leased, income-generating offices" : "administrative offices";


  // Browsing pages: one line under the H1, then straight to areas, projects
  // and listings (27 Nov: the market-summary paragraphs were dropped; prices,
  // sizes and projects are still answered in the FAQs).
  const intro = [
    // No counts or size ranges here (27 Nov): they change daily; the live
    // figures sit in the hero panel / promise card and the FAQs.
    // Rent (20 Dec): the searcher's own words, "office space for rent".
    rent
      ? `Looking for office space for rent ${at}${where}? Compare administrative offices by price per m², size and finishing.`
      : `Browse ${kind} ${deal.label === "as income properties" ? "for sale" : deal.label} ${at}${where}.`,
  ];

  const faqs: LandingCopy["faqs"] = [];
  if (s.perSqm) {
    const example = rent ? 200 : 150;
    faqs.push({
      question: rent ? `How much does it cost to rent an office ${at}?` : `How much does an office cost ${at}?`,
      answer:
        `Across the EGP-priced ${rent ? "offices for rent" : "units"} ${at} listed on PLACES, the middle half are priced at EGP ` +
        (rent
          ? `${fmt(roundNice(s.perSqm[0]))}–${fmt(roundNice(s.perSqm[2]))} ${perUnit}, so a ${example} m² office typically rents for about EGP ${fmtMoney(s.perSqm[0] * example)}–${fmtMoney(s.perSqm[2] * example)} a month.`
          : `${fmtMoney(s.perSqm[0])}–${fmtMoney(s.perSqm[2])} ${perUnit}, so a ${example} m² office typically costs about EGP ${fmtMoney(s.perSqm[0] * example)}–${fmtMoney(s.perSqm[2] * example)}.`) +
        " Prices depend on the project, floor, finishing and size.",
    });
  }
  if (s.sizeBands.length) {
    faqs.push({
      question: `What sizes of office space are available ${deal.label === "as income properties" ? "for sale" : deal.label} ${at}?`,
      answer: `Units range ${sizes}, with options ${list(s.sizeBands.map(([b]) => b))}.`,
    });
  }
  if (s.projects.length) {
    faqs.push({
      question: `Which projects have ${rent ? "offices for rent" : "offices for sale"} ${at}?`,
      answer: `The most listings right now are in ${list(s.projects)}. Each listing page shows the project, floor, finishing and price.`,
    });
  }
  if (loc.slug === "90th-street" && s.sides.north.length && s.sides.south.length) {
    const what = rent ? "offices for rent" : dealSlug === "buy" ? "offices for sale" : "income properties";
    faqs.push({
      question: `Which projects have ${what} on North and South 90th Street?`,
      answer: `On South 90th Street, the most ${what} right now are in ${list(s.sides.south)}. On North 90th Street, they are in ${list(s.sides.north)}. Each listing shows its project, floor, finishing and price.`,
    });
  }
  if (rent) {
    const small = s.sizeBands.find(([b]) => b === "under 100 m²")?.[1] ?? 0;
    if (small > 0) {
      faqs.push({
        question: `Are there small offices for rent ${at}?`,
        answer: `Yes. Some of the offices for rent ${at} are under 100 m², suitable for small teams.${s.areaMin ? ` The smallest is ${fmt(s.areaMin)} m².` : ""}`,
      });
    }
    const furnished = s.conditions.find(([c]) => c === "furnished")?.[1] ?? 0;
    if (furnished > 0) {
      faqs.push({
        question: `Can I rent a furnished office ${at}?`,
        answer: `Yes. Some of the offices for rent ${at} are offered furnished, ready to move into. Each listing shows its finishing level.`,
      });
    }
  }
  // Searches the portals win and these pages didn't answer (competitor check,
  // 5 Dec): owner-direct, costs on top of rent, buying in installments.
  if (rent) {
    faqs.push({
      question: `Should I rent an office ${at} directly from the owner or through a broker?`,
      answer: `You can deal with an owner directly, but you'll only see that owner's building and negotiate alone. A broker who represents the tenant compares offices across many buildings and projects ${at}, negotiates the rent, rent-free period and yearly increase, and reviews the lease before you sign. With PLACES the tenant pays nothing for this; the landlord pays our fee.`,
    });
    faqs.push({
      question: `What do I pay on top of the rent for an office ${at}?`,
      answer: `Besides the monthly rent, budget for the security deposit, service (maintenance) charges, utilities and the yearly rent increase written in the lease. Ask for a rent-free period to cover your fit-out, and whether the landlord will contribute to it. Together these decide what the office really costs over the lease.`,
    });
  } else if (dealSlug === "buy") {
    faqs.push({
      question: `Can I buy an office ${at} in installments?`,
      answer: `Often, yes. For new units bought from the developer, installment plans of 5 to 8 years are common, with a down payment of usually 5% to 20%. Ready and resale units are more often paid in cash or over a shorter plan. Ask us for the payment plan on any unit you like.`,
    });
  }
  faqs.push({
    question: `How do I ${rent ? "rent" : "buy"} an office ${at} through PLACES?`,
    answer: `Open any listing and choose "Book a viewing", or contact PLACES with your size, budget and move-in date and we'll send a shortlist of matching ${deal.variant(loc.name).replace(`in ${loc.name}`, at)}.`,
  });

  return {
    title: landingTitle(h1),
    description: landingDescription(dealSlug, loc.headingAt ?? at, s),
    h1,
    intro,
    listHeading: h1,
    faqs,
  };
}

// ---------- deal hubs: /rent, /buy, /income-property (all of Cairo) ----------

const CAIRO: LandingLocation = { slug: "", name: "Cairo", within: null };

/** Available units of one deal type across every PLACES location. */
export function hubRows<T extends LandingListing>(all: T[], deal: DealSlug): T[] {
  return LANDING_LOCATIONS.flatMap((loc) => landingRows(all, deal, loc.name));
}

export interface HubArea {
  loc: LandingLocation;
  count: number;
  /** Median EGP price per m² (monthly for rent); null when too few EGP-priced units. */
  median: number | null;
  /** The area's /{deal}/{loc} page when it has enough stock, else its area guide. */
  path: string;
}

export interface HubCopy extends LandingCopy {
  areas: HubArea[];
  /** Short line describing an area's median, e.g. "median EGP 1,300 per m² per month". */
  medianLabel: (median: number) => string;
}

export function hubCopy(dealSlug: DealSlug, all: LandingListing[]): HubCopy {
  const rows = hubRows(all, dealSlug);
  const base = landingCopy(dealSlug, CAIRO, landingStats(rows, CAIRO.name));
  const rent = DEALS[dealSlug].tx === "rent";
  const eligible = new Set(eligibleLandingPages(all).filter((p) => p.deal === dealSlug).map((p) => p.loc.slug));
  const areas = LANDING_LOCATIONS.map((loc) => {
    const locRows = landingRows(all, dealSlug, loc.name);
    const s = landingStats(locRows, loc.name);
    return {
      loc,
      count: locRows.length,
      median: s.perSqm ? s.perSqm[1] : null,
      path: eligible.has(loc.slug) ? landingPath(dealSlug, loc.slug) : `/locations/${loc.slug}`,
    };
  })
    .filter((a) => a.count > 0)
    .sort((a, b) => b.count - a.count);
  const kind = dealSlug === "income-property" ? "Leased offices for sale" : rent ? "Offices for rent" : "Offices for sale";
  const areaNames = areas.slice(0, 3).map((a) => a.loc.name);
  return {
    ...base,
    // Search snippets cut at ~155 characters.
    description: `${kind} across ${areas.length > 3 ? `${areaNames.join(", ")} and more` : list(areaNames)}. Compare prices per m², sizes and finishing${rent ? ", with free tenant representation" : ""}.`.slice(0, 155),
    areas,
    medianLabel: (m) => medianLabel(dealSlug, m),
  };
}

// ---------- price guide: what offices cost by finishing and size (5 Dec) ----------
// A small table the portals don't have, built from the live EGP-priced units.
// Shown on every hub and area page (rent, buy, income; EN + AR), client and
// server render alike. A row needs at least 3 priced units; the section needs
// at least 2 rows in one of its tables.

export const PRICE_GUIDE_MIN = 3;

const FINISH_GROUPS: Array<{ key: string; en: string; values: string[] }> = [
  { key: "core-shell", en: "Core & shell", values: ["core-shell"] },
  { key: "semi-finished", en: "Semi-finished", values: ["semi-finished"] },
  { key: "finished", en: "Finished", values: ["finished", "fully-finished"] },
  { key: "furnished", en: "Furnished or serviced", values: ["furnished", "serviced"] },
];
const SIZE_GROUPS: Array<{ key: string; en: string; test: (a: number) => boolean }> = [
  { key: "under-100", en: "Under 100 m²", test: (a) => a < 100 },
  { key: "100-300", en: "100–300 m²", test: (a) => a >= 100 && a < 300 },
  { key: "300-1000", en: "300–1,000 m²", test: (a) => a >= 300 && a < 1000 },
  { key: "1000-plus", en: "1,000 m² and above", test: (a) => a >= 1000 },
];

export interface PriceGuideRow {
  key: string;
  /** English label; Arabic pages map `key` to their own label. */
  label: string;
  /** Per m² (monthly for rent): 25th / 50th / 75th percentile. */
  perSqm: [number, number, number];
  /** Median total price (monthly for rent). */
  total: number;
}
export interface PriceGuide {
  byFinish: PriceGuideRow[];
  bySize: PriceGuideRow[];
}

function guideRow(key: string, label: string, rows: LandingListing[]): PriceGuideRow | null {
  const priced = rows.filter((r) => (r.currency ?? "EGP") !== "USD" && Number(r.price) > 0 && Number(r.area_sqm) > 0);
  if (priced.length < PRICE_GUIDE_MIN) return null;
  const per = priced.map((r) => Number(r.price) / Number(r.area_sqm)).sort((a, b) => a - b);
  const tot = priced.map((r) => Number(r.price)).sort((a, b) => a - b);
  return { key, label, perSqm: [quantile(per, 0.25), quantile(per, 0.5), quantile(per, 0.75)], total: quantile(tot, 0.5) };
}

/** Null when there isn't enough priced stock to say anything useful. */
export function priceGuide(rows: LandingListing[]): PriceGuide | null {
  const byFinish = FINISH_GROUPS.map((g) => guideRow(g.key, g.en, rows.filter((r) => g.values.includes(r.furnishing ?? "")))).filter(
    (r): r is PriceGuideRow => !!r,
  );
  const bySize = SIZE_GROUPS.map((g) => guideRow(g.key, g.en, rows.filter((r) => g.test(Number(r.area_sqm) || 0) && Number(r.area_sqm) > 0))).filter(
    (r): r is PriceGuideRow => !!r,
  );
  if (byFinish.length < 2 && bySize.length < 2) return null;
  return { byFinish: byFinish.length >= 2 ? byFinish : [], bySize: bySize.length >= 2 ? bySize : [] };
}

const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** "December 2026", in Cairo time. */
export const monthLabel = (d = new Date()) => {
  const cairo = new Date(d.toLocaleString("en-US", { timeZone: "Africa/Cairo" }));
  return `${MONTHS_EN[cairo.getMonth()]} ${cairo.getFullYear()}`;
};

/** Per m² figure for a table cell: "EGP 1,300" (rent) / "EGP 190,000" (sale). */
export const perSqmCell = (deal: DealSlug, n: number) => (DEALS[deal].tx === "rent" ? `EGP ${fmt(roundNice(n))}` : `EGP ${fmtMoney(n)}`);

export interface PriceGuideCopy {
  heading: string;
  lead: string;
  finishHeading: string;
  sizeHeading: string;
  colFinish: string;
  colSize: string;
  colPerSqm: string;
  colRange: string;
  colTotal: string;
  /** Explains the small range under each figure. */
  rangeNote: string;
  source: string;
}

export function priceGuideCopy(deal: DealSlug, place: string, at = `in ${place}`): PriceGuideCopy {
  const rent = DEALS[deal].tx === "rent";
  const what = deal === "income-property" ? "income properties" : "offices";
  return {
    heading: rent ? `Office rent prices ${at}` : deal === "buy" ? `Office prices ${at}` : `Income property prices ${at}`,
    lead: rent
      ? `What office space for rent ${at} costs by finishing and size, from the EGP-priced offices on PLACES.`
      : deal === "buy"
        ? `What office space for sale ${at} costs by finishing and size, from the EGP-priced units on PLACES.`
        : `What leased, income-generating offices ${at} cost by finishing and size, from the EGP-priced units on PLACES.`,
    finishHeading: "By finishing",
    sizeHeading: "By size",
    colFinish: "Finishing",
    colSize: "Size",
    colPerSqm: rent ? "Typical rent per m² a month" : "Typical price per m²",
    colRange: "Middle half",
    colTotal: rent ? "Typical monthly rent" : "Typical total price",
    rangeNote: "Typical is the median. The smaller figures show the range of the middle half of units.",
    source: `Source: ${what} listed on PLACES, ${monthLabel()}. Prices exclude USD-priced units.`,
  };
}

/** Plain HTML for the server render (crawlers and AI tools); same content as the React section. */
export function priceGuideHtml(deal: DealSlug, g: PriceGuide, c: PriceGuideCopy, esc: (s: string) => string, labelFor: (r: PriceGuideRow) => string = (r) => r.label, cell: (n: number) => string = (n) => perSqmCell(deal, n), totalCell: (n: number) => string = (n) => `EGP ${fmtMoney(n)}`): string {
  // The total column only on the size table: by finishing it would mix small and large units.
  const table = (title: string, col: string, rows: PriceGuideRow[], withTotal: boolean) =>
    rows.length
      ? `<h3>${esc(title)}</h3><table><thead><tr><th>${esc(col)}</th><th>${esc(c.colPerSqm)}</th><th>${esc(c.colRange)}</th>${withTotal ? `<th>${esc(c.colTotal)}</th>` : ""}</tr></thead><tbody>` +
        rows
          .map((r) => `<tr><td>${esc(labelFor(r))}</td><td>${esc(cell(r.perSqm[1]))}</td><td>${esc(`${cell(r.perSqm[0])} – ${cell(r.perSqm[2])}`)}</td>${withTotal ? `<td>${esc(totalCell(r.total))}</td>` : ""}</tr>`)
          .join("") +
        `</tbody></table>`
      : "";
  return `<h2>${esc(c.heading)}</h2><p>${esc(c.lead)}</p>` + table(c.finishHeading, c.colFinish, g.byFinish, false) + table(c.sizeHeading, c.colSize, g.bySize, true) + `<p>${esc(c.source)}</p>`;
}
