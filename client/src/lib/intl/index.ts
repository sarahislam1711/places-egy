// Chinese (/zh) and Turkish (/tr) pages: the text lives in zh.ts and tr.ts
// (one file per language, shape in types.ts); this file turns it into page
// copy with the same live figures as the English and Arabic pages.
// Keep free of "@/" imports: server/seo/render.ts and the build scripts import it.

import {
  DEALS,
  hubCopy,
  hubRows,
  landingStats,
  monthLabel,
  roundNice,
  type DealSlug,
  type LandingListing,
  type LandingStats,
  type PriceGuideCopy,
  type PriceGuideRow,
} from "../landing-pages";
import type { IntlLang, IntlText, LandingCopy, PlaceSlug } from "./types";
export type { IntlLang, IntlText } from "./types";

/**
 * The Chinese and Turkish text, filled in on demand (14 Dec). zh.ts and tr.ts
 * are ~28 KB compressed and every English and Arabic visitor downloaded them
 * in the main script. The browser loads a language's file only on its pages
 * (lib/intl/load.ts, before the page renders); the server and build scripts
 * import lib/intl/all.ts, which registers both up front.
 */
export const INTL = {} as Record<IntlLang, IntlText>;

export function registerIntl(lang: IntlLang, text: IntlText): void {
  INTL[lang] = text;
}

export const isIntl = (lang: string | null | undefined): lang is IntlLang => lang === "zh" || lang === "tr";

/** The language's text, or null on English and Arabic pages. */
export const intlText = (lang: string | null | undefined): IntlText | null => (isIntl(lang) ? INTL[lang] ?? null : null);

// ── Place names ──────────────────────────────────────────────────────────────

const PLACE_SLUGS: Record<string, PlaceSlug> = {
  "new cairo": "new-cairo",
  "fifth settlement": "new-cairo",
  "5th settlement": "new-cairo",
  "sheikh zayed": "sheikh-zayed",
  maadi: "maadi",
  "downtown cairo": "downtown-cairo",
  downtown: "downtown-cairo",
  "6th october": "6th-october",
  "6th of october": "6th-october",
  sheraton: "sheraton",
  "90th street": "90th-street",
  cairo: "cairo",
  "new capital": "new-capital",
  "new administrative capital": "new-capital",
};

/** "New Cairo" / "new-cairo" → 新开罗 / Yeni Kahire; unknown names stay as written. */
export function placeName(lang: IntlLang, nameOrSlug: string | null | undefined): string {
  const raw = (nameOrSlug ?? "").trim();
  if (!raw) return "";
  const places = INTL[lang].places;
  if (raw in places) return places[raw as PlaceSlug];
  const slug = PLACE_SLUGS[raw.toLowerCase().replace(/[-_]+/g, " ")];
  return slug ? places[slug] : raw;
}

// ── Numbers (Western digits; Turkish groups with dots, Chinese with commas) ──

const LOCALE: Record<IntlLang, string> = { zh: "en-US", tr: "tr-TR" };

/** Whole number in the language's grouping: 1,300 (zh) / 1.300 (tr). */
export const num = (lang: IntlLang, n: number) => Math.round(n).toLocaleString(LOCALE[lang]);

/** Money in figures, rounded like the English pages. Turkish shortens millions ("1,2 milyon"). */
export function money(lang: IntlLang, n: number): string {
  if (lang === "tr" && n >= 1_000_000) {
    const m = (n / 1_000_000).toLocaleString("tr-TR", { maximumFractionDigits: n >= 10_000_000 ? 0 : 1 });
    return `${m} milyon`;
  }
  return num(lang, roundNice(n));
}

/** Median per m², figure only ("1,300"), as on the English hero panel. */
export const medianFigure = (lang: IntlLang, deal: DealSlug, median: number) =>
  DEALS[deal].tx === "rent" ? num(lang, roundNice(median)) : money(lang, median);

export const medianLabel = (lang: IntlLang, deal: DealSlug, median: number) =>
  INTL[lang].dealPages.medianLabel(deal, medianFigure(lang, deal, median));

/** "1,300–9,000" sizes range in the language's grouping. */
export const sizeRange = (lang: IntlLang, min: number, max: number) => `${num(lang, min)}–${num(lang, max)}`;

// ── Deal pages ───────────────────────────────────────────────────────────────

const fmtFor = (lang: IntlLang) => ({ n: (x: number) => num(lang, x), money: (x: number) => money(lang, x) });

/** Copy for one deal type in one place (slug "cairo" for the hubs). */
export function landingCopyIntl(lang: IntlLang, deal: DealSlug, slug: PlaceSlug, s: LandingStats): LandingCopy {
  const d = INTL[lang].dealPages;
  const place = INTL[lang].places[slug];
  const h1 = d.heading(deal, place);
  return {
    title: d.title(deal, place),
    description: d.areaDescription(deal, place),
    h1,
    intro: [d.intro(deal, place, d.within[slug])],
    listHeading: h1,
    faqs: d.faqs(deal, place, s, fmtFor(lang)),
  };
}

export interface HubAreaIntl {
  slug: string;
  name: string;
  median: number | null;
  /** English path; links go through localHref() so they reach the twin once it exists. */
  path: string;
}

/** /zh/rent, /tr/rent …: all of Cairo, by area. */
export function hubCopyIntl(lang: IntlLang, deal: DealSlug, all: LandingListing[]): LandingCopy & { areas: HubAreaIntl[] } {
  const en = hubCopy(deal, all);
  const base = landingCopyIntl(lang, deal, "cairo", landingStats(hubRows(all, deal), "Cairo"));
  const areas = en.areas.map((a) => ({ slug: a.loc.slug, name: placeName(lang, a.loc.slug), median: a.median, path: a.path }));
  return { ...base, description: INTL[lang].dealPages.hubDescription(deal, areas.slice(0, 3).map((a) => a.name)), areas };
}

/** "December 2026" in the language (Cairo time, same month as the English pages). */
export function monthIntl(lang: IntlLang, d = new Date()): string {
  const [m, y] = monthLabel(d).split(" ");
  const i = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].indexOf(m);
  return lang === "zh" ? `${y}年${INTL[lang].dealPages.months[i]}` : `${INTL[lang].dealPages.months[i]} ${y}`;
}

export const priceGuideCopyIntl = (lang: IntlLang, deal: DealSlug, place: string): PriceGuideCopy =>
  INTL[lang].dealPages.priceGuide(deal, place, monthIntl(lang));

export const guideLabelIntl = (lang: IntlLang, r: PriceGuideRow) =>
  (INTL[lang].dealPages.guideLabels as Record<string, string>)[r.key] ?? r.label;

/** Table cells: "1,300 EGP" style, per the language's word for the currency. */
export const perSqmCellIntl = (lang: IntlLang, deal: DealSlug, n: number) => `${medianFigure(lang, deal, n)} ${INTL[lang].listing.egp}`;
export const totalCellIntl = (lang: IntlLang, n: number) => `${money(lang, n)} ${INTL[lang].listing.egp}`;

// ── Listing cards ────────────────────────────────────────────────────────────

/** Card title from the listing's own facts (the listing text itself is English). */
export function listingTitleIntl(
  lang: IntlLang,
  l: { transaction_type?: string | null; property_type?: string | null; location?: string | null; area_sqm?: number | null },
): string {
  const tx = (l.transaction_type ?? "").toLowerCase();
  return INTL[lang].listing.title({
    tx: tx === "sale" ? "sale" : tx === "income-property" ? "income-property" : "rent",
    commercial: (l.property_type ?? "admin") === "commercial",
    place: placeName(lang, l.location),
    size: l.area_sqm ? `${num(lang, l.area_sqm)} ${INTL[lang].listing.sqm}` : "",
  });
}

export function txLabelIntl(lang: IntlLang, tx: string | null | undefined): string {
  const t = (tx ?? "").toLowerCase();
  const L = INTL[lang].listing;
  return t === "sale" ? L.sale : t === "income-property" ? L.income : t === "rent" ? L.rent : "";
}

export function rentedLabelIntl(lang: IntlLang, l: { rental_end?: string | null }): string {
  const L = INTL[lang].listing;
  if (!l.rental_end) return L.rentedTbd;
  const d = new Date(`${l.rental_end}T00:00:00`);
  return L.rentedUntil(d.toLocaleDateString(`${L.dateLocale}-u-nu-latn`, { day: "numeric", month: "long", year: "numeric" }));
}

export const furnishingIntl = (lang: IntlLang, v: string | null | undefined) =>
  v ? (INTL[lang].listing.furnishing as Record<string, string>)[v] ?? "" : "";
export const subtypeIntl = (lang: IntlLang, v: string | null | undefined) =>
  v ? (INTL[lang].listing.subtype as Record<string, string>)[v] ?? "" : "";
export const currencyIntl = (lang: IntlLang, c: string | null | undefined) =>
  (c ?? "EGP").toUpperCase() === "USD" ? INTL[lang].listing.usd : INTL[lang].listing.egp;
