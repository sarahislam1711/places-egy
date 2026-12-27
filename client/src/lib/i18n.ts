// Language core. Shared by the React app, the server renderer (server/seo/*)
// and the build scripts (script/*), so it must not use "@/" imports or
// browser-only APIs.
//
// Four languages since 14 Dec: English (no prefix), Arabic /ar, Simplified
// Chinese /zh, Turkish /tr. Plan: seo-plans/11-chinese-turkish-website-plan.
//
// Rules (seo-plans/5-arabic-website-plan, section 3.2b, now for every language):
//   - A translated page lives at "/{lang}" + the English path (English slugs).
//   - A page has a twin in a language only when it is listed in that
//     language's live list (AR_LIVE, ZH_LIVE, TR_LIVE): fully translated,
//     reviewed and switched on. Until then it gets NO hreflang and no URL in
//     that language anywhere (sitemaps, switcher, links).
//   - A page with at least one twin carries one alternate per live language
//     plus x-default → English, identical on every twin.
//   - The Arabic blog (/ar/blog/*) has its own pairing via WordPress and is not
//     handled here.

import { STORIES_HUB, publishedStories, storyBySlug } from "./customer-stories";

export type Lang = "en" | "ar" | "zh" | "tr";
/** The translated languages (everything except English). */
export type TwinLang = Exclude<Lang, "en">;
export const TWIN_LANGS: readonly TwinLang[] = ["ar", "zh", "tr"];
export const LANGS: readonly Lang[] = ["en", ...TWIN_LANGS];

/**
 * Per-language constants. `hreflang` is what goes in <link rel="alternate">
 * and the sitemaps; `htmlLang` + `dir` go on <html>; `ogLocale` on share cards.
 */
export const LANG_INFO: Record<Lang, { prefix: string; hreflang: string; htmlLang: string; dir: "ltr" | "rtl"; ogLocale: string; label: string }> = {
  en: { prefix: "", hreflang: "en", htmlLang: "en", dir: "ltr", ogLocale: "en_EG", label: "English" },
  ar: { prefix: "/ar", hreflang: "ar", htmlLang: "ar", dir: "rtl", ogLocale: "ar_EG", label: "العربية" },
  zh: { prefix: "/zh", hreflang: "zh-Hans", htmlLang: "zh-Hans", dir: "ltr", ogLocale: "zh_CN", label: "中文" },
  tr: { prefix: "/tr", hreflang: "tr", htmlLang: "tr", dir: "ltr", ogLocale: "tr_TR", label: "Türkçe" },
};

export const SITE_ORIGIN = "https://places-egy.com";

/**
 * English paths whose Arabic twin is live. Add a path here only when the
 * Arabic page is complete (every word Arabic) and has been checked.
 */
export const AR_LIVE: readonly string[] = [
  // 29 Nov: home page /ar (reviewed in the preview).
  "/",
  // 29 Nov: the three deal hubs (reviewed in the preview).
  "/rent",
  "/buy",
  "/income-property",
  // 29 Nov: area pages (reviewed: /ar/rent/new-cairo). Listed in the sitemap
  // only while the English page has enough stock.
  "/rent/new-cairo",
  "/buy/new-cairo",
  "/income-property/new-cairo",
  "/rent/sheikh-zayed",
  "/rent/maadi",
  // 6 Dec: 90th Street pages (street inside New Cairo; same template).
  "/rent/90th-street",
  "/buy/90th-street",
  "/income-property/90th-street",
  // 19 Dec: office-type pages (small and furnished offices for rent).
  "/rent/small-offices",
  "/rent/furnished-offices",
  // 29 Nov: tenant representation service page + contact (reviewed in the preview).
  "/services/tenant-representation",
  "/contact",
  // 29 Nov: services page + the other four service pages (reviewed in the preview).
  "/services",
  "/services/primary-property",
  "/services/property-resale",
  "/services/investment-consultation",
  "/services/income-generating-property",
  // 29 Nov: guides, why PLACES, glossary, market report page and the legal
  // pages. (/saved stays out: it is per visitor and never indexed.)
  "/guides",
  "/guides/office-rental-prices-cairo-2026",
  "/guides/how-to-rent-office-cairo",
  "/guides/buy-vs-rent-office-cairo",
  "/guides/office-size-guide",
  "/guides/office-fit-out-costs-cairo",
  "/guides/how-to-choose-office-broker-egypt",
  // 14 Dec: foreign-company guide.
  "/guides/foreign-company-office-egypt",
  // 24 Dec: free tools (hub + calculators).
  "/tools",
  "/tools/office-space-calculator",
  "/tools/salary-calculator",
  "/tools/property-sale-tax-calculator",
  "/tools/lease-cost-calculator",
  "/tools/office-fit-out-cost-calculator",
  "/tools/mortgage-calculator",
  "/tools/buy-or-rent-calculator",
  "/tools/rental-yield-calculator",
  "/tools/feddan-qirat-converter",
  "/why-places",
  "/resources/market-report",
  "/privacy-policy",
  "/terms-of-service",
  // 29 Nov (switched on): office types, locations hub + areas, developers hub + 34 developer pages.
  "/admin",
  "/admin/business-park",
  "/admin/business-building",
  "/admin/mixed-use",
  "/locations",
  "/locations/new-cairo",
  "/locations/sheikh-zayed",
  "/locations/6th-october",
  "/locations/maadi",
  "/locations/downtown-cairo",
  "/locations/sheraton",
  "/developers",
  // 29 Nov (switched on): projects directory.
  "/projects",
  // 29 Nov (switched on): listings browse pages + every listing with Arabic text.
  "/listings",
  "/developers/afaaq",
  "/developers/akoya",
  "/developers/al-futtaim",
  "/developers/al-jazi",
  "/developers/al-rabat-properties",
  "/developers/amer-group",
  "/developers/arabella",
  "/developers/catalyst",
  "/developers/el-hazek",
  "/developers/el-sewedy",
  "/developers/emaar",
  "/developers/horizon-egypt",
  "/developers/imkan-misr",
  "/developers/inma-developments",
  "/developers/kvrd",
  "/developers/larz",
  "/developers/lmd",
  "/developers/madinet-masr",
  "/developers/majid-al-futtaim",
  "/developers/marakez",
  "/developers/misr-italia",
  "/developers/modad",
  "/developers/morshedy",
  "/developers/ora",
  "/developers/palm-hills",
  "/developers/pre-developments",
  "/developers/raslan-group",
  "/developers/sky",
  "/developers/sodic",
  "/developers/the-ark-developments",
  "/developers/the-waterway",
  "/developers/town-writers",
  "/developers/upwyde",
  "/developers/wealth",
];

/**
 * Which text table to read for `lang`. The shared UI text (menus, forms,
 * pop-ups) exists in English and Arabic today; Chinese and Turkish read the
 * English one until their own tables are added with the pilot pages.
 */
export function textLang(lang: Lang): "en" | "ar" {
  return lang === "ar" ? "ar" : "en";
}

/**
 * English paths that are BUILT in Chinese and Turkish (pilot, 14 Dec): the
 * router, the server render and the build serve /zh/… and /tr/… for these
 * only (everything else 404s). Built is not live: a page is indexed and paired
 * (hreflang, sitemap, links) only once it is also in ZH_LIVE / TR_LIVE, after
 * native review. ZH_LIVE and TR_LIVE must stay subsets of this list.
 */
export const INTL_PAGES: readonly string[] = [
  "/",
  "/rent",
  "/rent/new-cairo",
  "/services/tenant-representation",
  "/guides/how-to-choose-office-broker-egypt",
  "/contact",
  // Batch 2 (14 Dec)
  "/buy",
  "/guides/office-rental-prices-cairo-2026",
  "/guides/how-to-rent-office-cairo",
  "/locations/new-cairo",
  "/why-places",
  // Batch 3 (14 Dec)
  "/guides/foreign-company-office-egypt",
  // Batch 4 (27 Dec): the other area and deal pages Arabic has, same shared
  // template, plus the services hub. Reviewed by the user and live 27 Dec.
  "/income-property",
  "/buy/new-cairo",
  "/income-property/new-cairo",
  "/rent/sheikh-zayed",
  "/rent/maadi",
  "/rent/90th-street",
  "/buy/90th-street",
  "/income-property/90th-street",
  "/services",
  // 27 Dec: the listings hub (and /listings/page/N). Built, noindex until the
  // user reviews it (INTL_UNREVIEWED). Individual listing pages stay noindex
  // in Chinese and Turkish even once it is live (see hasTwin).
  "/listings",
];

/** Built in Chinese and Turkish but not reviewed yet: served noindex, no hreflang, not in the sitemaps. */
const INTL_UNREVIEWED: readonly string[] = ["/listings"];


/**
 * English paths whose Chinese / Turkish twin is live. Same rule as AR_LIVE:
 * add a path only when the page is complete in that language and a native
 * speaker has reviewed it. 14 Dec: all 12 pages reviewed by the team and
 * switched on in both languages (indexed, hreflang-paired, in the sitemaps).
 * 27 Dec: batch 4 (9 pages) reviewed and switched on too.
 * Separate arrays (tests add to them temporarily).
 */
export const ZH_LIVE: readonly string[] = INTL_PAGES.filter((p) => !INTL_UNREVIEWED.includes(p));
export const TR_LIVE: readonly string[] = INTL_PAGES.filter((p) => !INTL_UNREVIEWED.includes(p));

/** Whether /zh/… or /tr/… exists for this page (built, live or not). */
export const builtInIntl = (path: string) => {
  const p = englishPath(path.split(/[?#]/)[0].replace(/\/+$/, "") || "/");
  return INTL_PAGES.includes(p) || (INTL_PAGES.includes("/listings") && LISTING_INDEX.test(p));
};

export const LIVE: Record<TwinLang, readonly string[]> = { ar: AR_LIVE, zh: ZH_LIVE, tr: TR_LIVE };

/** "/ar/rent" → "/rent", "/zh" → "/", "/tr/contact" → "/contact"; English paths unchanged. */
export function englishPath(path: string): string {
  for (const l of TWIN_LANGS) {
    const pre = LANG_INFO[l].prefix;
    if (path === pre || path === `${pre}/`) return "/";
    if (path.startsWith(`${pre}/`)) return path.slice(pre.length);
  }
  return path;
}

/** "/rent" in "zh" → "/zh/rent"; "/" in "tr" → "/tr"; in "en" → the English path. */
export function pathIn(path: string, lang: Lang): string {
  const p = englishPath(path);
  if (lang === "en") return p;
  return p === "/" ? LANG_INFO[lang].prefix : `${LANG_INFO[lang].prefix}${p}`;
}

/** "/rent" → "/ar/rent", "/" → "/ar". */
export function arabicPath(enPath: string): string {
  return pathIn(enPath, "ar");
}

export function langOfPath(path: string): Lang {
  for (const l of TWIN_LANGS) {
    const pre = LANG_INFO[l].prefix;
    if (path === pre || path.startsWith(`${pre}/`)) return l;
  }
  return "en";
}

// Listing pages (29 Nov): /listings, /listings/page/N and /listings/{id}-{slug}
// all have twins once "/listings" is in a language's live list. (A listing
// whose text in that language isn't ready yet redirects back to English; the
// server pairs listing pages in hreflang/sitemaps only when the text exists.)
const LISTING_PAGE = /^\/listings(?:\/page\/\d+|\/\d+(?:-[^/]*)?)?$/;
// Chinese and Turkish listing pages are machine-translated and always noindex
// (19 Dec): only the hub and its numbered pages get twins there.
const LISTING_INDEX = /^\/listings(?:\/page\/\d+)?$/;
// Project pages (2 Dec): /projects/{slug} is built in every language that has
// "/projects" live.
const PROJECT_PAGE = /^\/projects\/[a-z0-9-]+$/;

// Customer Stories (5 Dec): every story is written in English and Arabic, so
// the hub and each published story always have their Arabic twin. (Not in
// Chinese or Turkish.)
const STORY_PAGE = /^\/customer-stories\/([a-z0-9-]+)$/;
function isLiveStoryPage(p: string): boolean {
  if (p === STORIES_HUB) return publishedStories().length > 0;
  const m = STORY_PAGE.exec(p);
  return !!m && !!storyBySlug(m[1]);
}

/** Does this page (given in any language) have a live twin in `lang`? */
export function hasTwin(path: string, lang: TwinLang): boolean {
  const p = englishPath(path.split(/[?#]/)[0].replace(/\/+$/, "") || "/");
  const live = LIVE[lang];
  return (
    live.includes(p) ||
    (live.includes("/listings") && (lang === "ar" ? LISTING_PAGE : LISTING_INDEX).test(p)) ||
    (live.includes("/projects") && PROJECT_PAGE.test(p)) ||
    (lang === "ar" && isLiveStoryPage(p))
  );
}

/** Does this page (given in either language) have a live Arabic twin? */
export function hasArabicTwin(path: string): boolean {
  return hasTwin(path, "ar");
}

/** The translated languages this page is live in (English is always there). */
export function liveLangs(path: string): TwinLang[] {
  return TWIN_LANGS.filter((l) => hasTwin(path, l));
}

/**
 * This page in `lang`, or null when it does not exist there. English always
 * exists for a page that has any twin.
 */
export function pathInLang(path: string, lang: Lang): string | null {
  if (lang === "en") return englishPath(path);
  return hasTwin(path, lang) ? pathIn(path, lang) : null;
}

/**
 * The same page in "the other language" of the English/Arabic pair, or null
 * when there is no Arabic twin. (Kept for the Arabic site; use pathInLang for
 * a specific language.)
 */
export function twinPath(path: string): string | null {
  if (!hasArabicTwin(path)) return null;
  return langOfPath(path) === "ar" ? englishPath(path) : arabicPath(path);
}

export type Alternate = { hreflang: string; url: string };

/**
 * hreflang set for a page (any language). Empty when it has no twin at all.
 * Order: en, then each live language (ar, zh-Hans, tr), then x-default.
 */
export function alternatesFor(path: string, origin: string = SITE_ORIGIN): Alternate[] {
  // A page that isn't live in its own language (e.g. a noindex Chinese listing
  // page, 19 Dec) is paired with nothing, even when its English twin is.
  const own = langOfPath(path.split(/[?#]/)[0]);
  if (own !== "en" && !hasTwin(path, own)) return [];
  const langs = liveLangs(path);
  if (!langs.length) return [];
  const en = englishPath(path.split(/[?#]/)[0].replace(/\/+$/, "") || "/");
  // Must equal each page's canonical: the home page keeps its trailing slash
  // ("https://places-egy.com/"), every other page has none.
  const enUrl = `${origin}${en}`;
  return [
    { hreflang: "en", url: enUrl },
    ...langs.map((l) => ({ hreflang: LANG_INFO[l].hreflang, url: `${origin}${pathIn(en, l)}` })),
    { hreflang: "x-default", url: enUrl },
  ];
}

/**
 * Link for an area card: the area guide in `lang` when it exists; otherwise
 * that language's rent page for the area; otherwise the English guide.
 */
export function areaPageHref(slug: string, lang: Lang): string {
  const guide = `/locations/${slug}`;
  if (lang === "en" || hasTwin(guide, lang)) return localHref(guide, lang);
  if (hasTwin(`/rent/${slug}`, lang)) return pathIn(`/rent/${slug}`, lang);
  return guide;
}

/**
 * Where a link should point for a reader in `lang`: the twin in that language
 * when it exists, otherwise the English page (never a missing URL).
 */
export function localHref(enPath: string, lang: Lang): string {
  if (lang !== "en" && hasTwin(enPath, lang)) return pathIn(enPath, lang);
  return enPath;
}
