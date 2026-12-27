import type { Express } from "express";
import { isBlogCategory } from "./seo/known-routes";

const BLOG_SLUG_TTL_MS = 10 * 60 * 1000;
type BlogSlugs = {
  at: number;
  en: Set<string>;
  ar: Set<string>;
  /** EN slug -> its Arabic translation's slug (decoded), from Polylang pairs. */
  enToAr: Map<string, string>;
};
let blogSlugCache: BlogSlugs | null = null;

function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s).toLowerCase();
  } catch {
    return s.toLowerCase();
  }
}

type WpSlugRow = { id: number; slug: string; translations?: Record<string, number> };

async function fetchSlugs(lang: "en" | "ar"): Promise<WpSlugRow[]> {
  const api = process.env.WORDPRESS_API_URL;
  if (!api) return [];
  const res = await fetch(`${api}/posts?lang=${lang}&per_page=100&_fields=id,slug,translations`, {
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) throw new Error(`WP ${res.status}`);
  return (await res.json()) as WpSlugRow[];
}

export async function getBlogSlugSets(): Promise<BlogSlugs> {
  if (blogSlugCache && Date.now() - blogSlugCache.at < BLOG_SLUG_TTL_MS) return blogSlugCache;
  try {
    const [en, ar] = await Promise.all([fetchSlugs("en"), fetchSlugs("ar")]);
    const arById = new Map(ar.map((p) => [p.id, safeDecode(p.slug)]));
    const enToAr = new Map<string, string>();
    for (const p of en) {
      const arSlug = p.translations?.ar ? arById.get(p.translations.ar) : undefined;
      if (arSlug) enToAr.set(safeDecode(p.slug), arSlug);
    }
    blogSlugCache = {
      at: Date.now(),
      en: new Set(en.map((p) => safeDecode(p.slug))),
      ar: new Set(ar.map((p) => safeDecode(p.slug))),
      enToAr,
    };
  } catch {
    // Keep serving stale sets (or none) for a minute rather than hitting WP on every request.
    blogSlugCache = {
      at: Date.now() - BLOG_SLUG_TTL_MS + 60_000,
      en: blogSlugCache?.en ?? new Set(),
      ar: blogSlugCache?.ar ?? new Set(),
      enToAr: blogSlugCache?.enToAr ?? new Map(),
    };
  }
  return blogSlugCache;
}

// Permanent (301) redirects for retired URLs — preserves SEO link equity
// and keeps any external bookmarks landing on a useful page.
export const PERMANENT_REDIRECTS: Record<string, string> = {
  "/services/corporate-leasing": "/services/tenant-representation",
  // Leasing page became the tenant representation page (2026-11-25).
  "/services/leasing": "/services/tenant-representation",
  "/admin-offices": "/admin",
  "/admin-offices/business-park": "/admin/business-park",
  "/admin-offices/business-building": "/admin/business-building",
  "/admin-offices/mixed-use": "/admin/mixed-use",
  "/admin-offices/mixed-use-mall": "/admin/mixed-use",
  "/office-spaces": "/",
  // Favorites/saved-listings page was briefly built as /my-favorites and
  // /favorites in early drafts. Canonical URL is now /saved (matches Redfin
  // convention). Preserve any accidentally-shared bookmarks by 301'ing both
  // legacy variants forward.
  "/my-favorites": "/saved",
  "/favorites": "/saved",
  "/wishlist": "/saved",
  // Ghost URL that Google crawled from an old backlink / scraper. The
  // SPA catch-all was serving a 200 with a blank shell → Google (correctly)
  // flagged it as a soft 404 in GSC. 301 to the real blog hub preserves
  // any inbound link equity + lands visitors somewhere useful.
  "/blog-list": "/blog",
  // PLACES retired its commercial offering — all /commercial* paths now
  // route to the homepage so external links + indexed URLs land on a
  // useful page that reflects the new admin-only positioning.
  "/commercial": "/",
  "/commercial/mega-mall": "/",
  "/commercial/mega-malls": "/",
  "/commercial/strip-mall": "/",
  "/commercial/strip-malls": "/",
  "/commercial/drive-through": "/",
  "/commercial/drive-thru": "/",
  // Six developer pages retired 2026-08-30 — pages were built with
  // placeholder content on 2026-08-25 and never completed. All 6 now
  // 301 to the main /developers hub so any external bookmarks, indexed
  // Google results, or old links land somewhere useful. /developers/milcon
  // was itself a 301 to /developers/mercon (renamed 2026-08-25); with
  // mercon retired we point milcon directly at the hub too so users
  // don't hop through a chain of redirects.
  "/developers/milcon": "/developers",
  "/developers/makateb-offices": "/developers",
  "/developers/concord-group": "/developers",
  "/developers/eloia": "/developers",
  "/developers/living-in": "/developers",
  "/developers/regents": "/developers",
  "/developers/mercon": "/developers",
  // Phantom /admin/{location} URLs Google indexed (probably from old internal
  // links or a stale sitemap). These match the generic /admin/:type SPA route
  // which shows the ListingsPage — but with wrong meta (homepage title +
  // canonical to /), causing GSC "Alternate page with proper canonical" +
  // "Crawled - currently not indexed" reports. Redirect each to the real
  // /locations/{slug} page which has its own meta + content.
  "/admin/new-cairo": "/locations/new-cairo",
  "/admin/sheikh-zayed": "/locations/sheikh-zayed",
  "/admin/6th-october": "/locations/6th-october",
  "/admin/downtown-cairo": "/locations/downtown-cairo",
  "/admin/sheraton": "/locations/sheraton",
  "/admin/maadi": "/locations/maadi",

  // Arabic blog slug cleanup (2026-09-11). Old slugs had 3 patterns Google
  // + Arabic readers hate: `ar-blog-<english>` prefixes (Polylang collision
  // workaround), `-2` suffixes (same-slug collision), and mixed English
  // words in Arabic URLs. Renamed to native Arabic slugs that read
  // naturally in search results + share previews and rank for Arabic
  // keyword queries. Every old URL 301s to the new Arabic URL so Google
  // transfers ranking signal and any inbound WhatsApp/email links still
  // land on the right post.
  "/ar/blog/ar-blog-admin-offices-egypt-guide": "/ar/blog/دليل-المكاتب-الادارية-مصر",
  "/ar/blog/types-of-admin-offices-egypt-2": "/ar/blog/انواع-المكاتب-الادارية-مصر",
  "/ar/blog/business-parks-egypt-2": "/ar/blog/دليل-بيزنس-بارك-مصر",
  "/ar/blog/business-buildings-egypt-2": "/ar/blog/المبانى-الادارية-مصر",
  // Target posts no longer exist in WP — send to the hub instead of a dead end.
  "/ar/blog/ar-blog-new-capital-right-for-your-company": "/ar/blog",
  "/ar/blog/ar-blog-business-park-vs-street-location": "/ar/blog",
  "/ar/blog/ar-blog-types-of-admin-offices-egypt": "/ar/blog/انواع-المكاتب-الادارية-مصر",
  "/ar/blog/ar-blog-mistakes-buying-office-new-cairo": "/ar/blog/اخطاء-شراء-مكتب-التجمع-الخامس",
  "/ar/blog/ar-blog-new-cairo-vs-administrative-capital-offices": "/ar/blog/التجمع-الخامس-ام-العاصمة-الادارية",
  "/ar/blog/أفضل-مناطق-المكاتب-الإدارية-في-القاهر": "/ar/blog/افضل-اماكن-المكاتب-التجمع-الخامس",
  "/ar/blog/ar-blog-new-cairo-vs-sheikh-zayed-offices": "/ar/blog/التجمع-الخامس-ام-الشيخ-زايد-للشركات",
  "/ar/blog/ar-blog-north-90-street-offices": "/ar/blog/مكاتب-التسعين-الشمالى",
  "/ar/blog/ar-blog-south-90-street-offices": "/ar/blog/مكاتب-التسعين-الجنوبى",

  // English blog post renames (2026-09-11). Trimming redundant suffixes
  // and standardising on `offices-for-{rent,sale}-new-cairo` shape so
  // the URLs match the same keyword pattern searchers type. Every old
  // variant collapses to the final slug in ONE hop (no redirect chains
  // — Google treats chained 301s as slightly weaker signals).
  "/blog/office-space-for-rent-in-new-cairo-a-practical-business-guide": "/blog/offices-for-rent-new-cairo",
  "/blog/office-space-for-rent-new-cairo": "/blog/offices-for-rent-new-cairo",
  "/blog/offices-for-sale-in-new-cairo-what-to-check-before-buying": "/blog/offices-for-sale-new-cairo",
  // Old Arabic copy of the same slug: Search Console 404 (1 Dec). Arabic twin is post #24.
  "/ar/blog/offices-for-sale-in-new-cairo-what-to-check-before-buying": "/ar/blog/مكاتب-للبيع-التجمع-الخامس",
  // North/South 90 Street EN post slug cleanup (2026-09-11). Post #80
  // was renamed from `blog-north-90-street-offices-new-cairo` → the
  // freed slug `north-90-street-offices` (post #86 vacated it after
  // being corrected to `south-90-street-offices`). Only redirecting
  // the truly-abandoned old URL — `/blog/north-90-street-offices`
  // itself is NOT redirected because it now correctly serves post #80.
  //
  // Google will notice the content behind `north-90-street-offices`
  // changed (South content → North content) on its next recrawl. This
  // costs some historical ranking signal for the URL, which is
  // unavoidable when a URL is repurposed. Alternative would have been
  // to keep #86 at a new slug and 301 the old one — user chose to swap
  // in-place for the cleaner shorter slug.
  "/blog/blog-north-90-street-offices-new-cairo": "/blog/north-90-street-offices",

  // Post repurposed 2026-09-12: an old "offices for SALE in New Cairo"
  // Arabic post was rewritten to be about "offices for RENT". Old sale
  // URL → new rent URL so any inbound backlinks or Google-indexed URLs
  // land on the current content.
  "/ar/blog/مكاتب-إدارية-للبيع-القاهرة-الجديدة-2": "/ar/blog/مكاتب-إدارية-للإيجار-القاهرة-الجديدة",
  "/ar/blog/تكلفة-المكتب-الحقيقية-ما-وراء-سعر-الإي": "/ar/blog/تكلفة-المكتب-الحقيقية",
  "/ar/blog/how-to-choose-company-office-location-cairo": "/ar/blog/اختيار-مقر-الشركة-القاهرة",
  "/ar/blog/مكاتب-إدارية-للبيع-في-القاهرة-الجديدة": "/ar/blog/مكاتب-للبيع-التجمع-الخامس",
  "/ar/blog/مكاتب-إدارية-للبيع-في-القاهرة-الجديدة-2": "/ar/blog/مكاتب-للبيع-التجمع-الخامس",
  "/ar/blog/أشتري-ولا-أأجر-مكتب-لشركتي-دليل-عملي-ق": "/ar/blog/شراء-ام-ايجار-مكتب",

  // `-2` Polylang-collision slugs renamed to Arabic in WP (2026-10-18).
  // Post 193's target is truncated by WP's slug length limit — keep it exact.
  "/ar/blog/mixed-use-buildings-egypt-2": "/ar/blog/المباني-متعددة-الاستخدامات",
  "/ar/blog/business-building-vs-business-park-2": "/ar/blog/البيزنس-بارك-و-المبنى-الإداري",
  "/ar/blog/mixed-use-vs-business-park-2": "/ar/blog/بيزنس-بارك-و-المشروع-متعدد-الاستخداما",
  "/ar/blog/core-and-shell-offices-2": "/ar/blog/ما-هو-الكور-اند-شل",
  "/ar/blog/office-finishing-types-egypt-2": "/ar/blog/أنواع-تشطيب-المكاتب-مصر",
  "/ar/blog/offices-mixed-use-buildings-pros-cons-2": "/ar/blog/مميزات-وعيوب-المباني-متعددة-الاستخدا",

  // Wrong slugs linked from inside blog articles (scripts/blog-link-check.ts, 2026-10-28).
  "/blog/business-park-vs-business-building": "/blog/business-building-vs-business-park",
  "/blog/common-types-admin-offices-egypt": "/blog/types-of-admin-offices-egypt",
  // No English version of this article exists; closest topic.
  "/blog/ready-to-move-vs-core-and-shell-offices-egypt": "/blog/core-and-shell-offices",
  "/ar/blog/ready-to-move-vs-core-and-shell-offices-egypt":
    "/ar/blog/ready-to-move-vs-core-and-shell-offices-in-egypt-تختار-مكتب-جاهز-ولا-تجهزه-بنف",
  "/ar/blog/business-park-mixed-use": "/ar/blog/بيزنس-بارك-و-المشروع-متعدد-الاستخداما",

  // Old URLs GSC still reported as 404 on 2026-11-19 (crawled 15–17 Nov, so
  // something still links to them). Each goes to its closest live page.
  // No Arabic twin exists for the yield post, so it lands on the English one.
  "/ar/blog/office-investment-yield-new-cairo": "/blog/office-investment-yield-new-cairo",
  "/ar/blog/blog-north-90-street-offices-new-cairo": "/ar/blog/مكاتب-التسعين-الشمالى",
  // GSC 404 (crawled 24 Nov): the Arabic copy of the old New Cairo rent guide.
  // Its English twin already goes to /blog/offices-for-rent-new-cairo; this one
  // goes to the live Arabic post on the same topic.
  // 27 Nov: merged into the guide — the two split the same searches in Search
  // Console (post 28 / guide 27 impressions in 90 days). The WordPress post is
  // left out of the blog sitemap and hreflang (isRedirectedPath).
  "/blog/how-much-office-space-do-i-need": "/guides/office-size-guide",
  "/ar/blog/office-space-for-rent-in-new-cairo-a-practical-business-guide": "/ar/blog/مكاتب-إدارية-للإيجار-القاهرة-الجديدة",
  "/blog/where-to-buy-office-cairo-guide": "/blog/offices-for-sale-new-cairo",
  // Exact entry so this doesn't hop through the /resources/blog prefix rule
  // into the old 404 above.
  "/resources/blog/where-to-buy-office-cairo-guide": "/blog/offices-for-sale-new-cairo",
  "/developers/palm-hills-1": "/developers/palm-hills",

  // Old Arabic URLs still getting search impressions but returning 404 (GSC, 2026-11-25).
  // The first has the Arabic question mark ؟ in it, unlike the entry above.
  "/ar/blog/أشتري-ولا-أأجر-مكتب-لشركتي؟-دليل-عملي-ق": "/ar/blog/شراء-ام-ايجار-مكتب",
  "/ar/blog/دليل-المكاتب-الإدارية-مصر": "/ar/blog/دليل-المكاتب-الادارية-مصر",
  "/ar/blog/مكاتذ-التسعين-الشمالى": "/ar/blog/مكاتب-التسعين-الشمالى",

  // The Arabic glossary was dropped (29 Nov); its address goes to the Arabic guides.
  "/ar/glossary": "/ar/guides",
  // Page 1 of the listings index is the index itself.
  "/listings/page/1": "/listings",
  // Too little is known about these two for a useful page (user, 27 Dec):
  // their addresses go to the developer. Their listings stay live.
  "/projects/three-towers": "/developers/emaar",
  "/ar/projects/three-towers": "/ar/developers/emaar",
  "/projects/mivida-linea": "/developers/emaar",
  "/ar/projects/mivida-linea": "/ar/developers/emaar",
  "/ar/listings/page/1": "/ar/listings",
};

// Prefix redirects for path roots that have moved. Anything matching the
// `from` prefix is rewritten to the `to` prefix, preserving the rest of the
// path and the query string. Order matters: longer prefixes first.
const PREFIX_REDIRECTS: { from: string; to: string }[] = [
  { from: "/resources/blog", to: "/blog" },
  { from: "/resources/faqs", to: "/faqs" },
  { from: "/resources/glossary", to: "/glossary" },
];

// req.path arrives percent-encoded, but Arabic keys above are written as plain
// Arabic — match on the decoded form so those entries actually fire.
const DECODED_REDIRECTS = new Map(
  Object.entries(PERMANENT_REDIRECTS).map(([k, v]) => [k.normalize("NFC"), v]),
);

// Emit lowercase %xx so the Location matches the canonical URLs (WP slug form).
function canonicalEncode(target: string): string {
  return encodeURI(safeDecodePath(target)).replace(/%[0-9A-F]{2}/g, (m) => m.toLowerCase());
}

function safeDecodePath(s: string): string {
  try {
    return decodeURI(s);
  } catch {
    return s;
  }
}

/** True when this exact path 301s elsewhere: keep it out of sitemaps and hreflang. */
export function isRedirectedPath(path: string): boolean {
  return DECODED_REDIRECTS.has(safeDecodePath(path).normalize("NFC"));
}

function lookupRedirect(rawPath: string): string | undefined {
  let decoded: string;
  try {
    decoded = decodeURIComponent(rawPath).normalize("NFC");
  } catch {
    decoded = rawPath;
  }
  const direct = DECODED_REDIRECTS.get(decoded);
  if (direct) return direct;
  // Old Arabic slugs also leaked under /blog/* (former sitemap bug).
  if (decoded.startsWith("/blog/")) {
    const viaAr = DECODED_REDIRECTS.get(`/ar${decoded}`);
    // An /ar/ entry can point at the live English post with the same slug
    // (e.g. office-investment-yield-new-cairo): following it would loop.
    if (viaAr && viaAr.normalize("NFC") !== decoded) return viaAr;
    if (decoded.startsWith("/blog/ar-blog-")) return `/ar${decoded}`;
  }
  return undefined;
}

// /listings/{id}-{slug} and its /ar, /zh and /tr twins. Slash-tolerant:
// listing-redirect.ts looks the listing up and drops the slash in the same hop.
export const LISTING_PATH = /^(\/ar|\/zh|\/tr)?\/listings\/(\d+)(?:-[^/]*)?\/*$/;

const trimSlash = (path: string) => (path.length > 1 ? path.replace(/\/+$/, "") || "/" : path);

// Retired blog categories. "Uncategorized" and "Guides and Tips" (common
// WordPress slug variants, English and Arabic) go to the main category.
const RETIRED_CATEGORIES = new Set([
  "uncategorized",
  "uncategorised",
  "غير-مصنف",
  "guides-and-tips",
  "guides-tips",
  "guides",
  "tips",
  "guides-tips-en",
  "أدلة ونصائح",
  "أدلة-ونصائح",
  "الأدلة-والنصائح",
  "الأدلة والنصائح",
  "نصائح",
  "أدلة",
]);

async function categoryRedirect(path: string, query: string): Promise<string | undefined> {
  const m = path.match(/^(\/ar)?\/blog(?:(\/category)(?:\/(.+))?)?$/);
  if (!m) return undefined;
  const base = `${m[1] ?? ""}/blog`;
  if (m[2] && !m[3]) return base; // /blog/category without a category
  let category: string;
  if (m[3]) {
    try {
      category = decodeURIComponent(m[3]);
    } catch {
      return undefined;
    }
  } else {
    // Legacy /blog?category=foo → /blog/category/foo
    const values = new URLSearchParams(query).getAll("category");
    if (values.length !== 1) return undefined;
    category = values[0];
  }
  const lower = category.toLowerCase();
  if (RETIRED_CATEGORIES.has(lower) || /^uncategori[sz]ed-/.test(lower)) {
    category = m[1] ? "المكاتب-الإدارية" : "admin-offices";
  } else if (m[3]) {
    return undefined; // already a clean category URL
  } else if (!category.trim() || !(await isBlogCategory(category))) {
    return base; // ?category= left empty or naming no real category: the blog, not a 404
  }
  return `${base}/category/${encodeURIComponent(category)}`;
}

type Location = { path: string; query: string };

/** One redirect rule applied to an address, or undefined when none matches. */
async function nextStep({ path, query }: Location): Promise<Location | undefined> {
  const bare = trimSlash(path);
  const target = lookupRedirect(bare);
  if (target) return { path: canonicalEncode(target), query };

  for (const { from, to } of PREFIX_REDIRECTS) {
    if (path === from || path.startsWith(`${from}/`)) return { path: to + path.slice(from.length), query };
  }

  // The category moves from the query string into the path, so the query goes.
  const category = await categoryRedirect(bare, query);
  if (category) return { path: category, query: "" };

  const post = bare.match(/^(\/ar)?\/blog\/([^/]+)$/);
  if (post) {
    const slug = safeDecode(post[2]);
    const { en, ar, enToAr } = await getBlogSlugSets();
    if (!post[1]) {
      // Arabic posts were once listed in the sitemap under /blog/<slug>, where
      // they serve the SPA shell with a homepage canonical.
      if (ar.has(slug) && !en.has(slug)) return { path: canonicalEncode(`/ar/blog/${post[2]}`), query };
    } else {
      // /ar/blog/<english-slug> (a common hand-typed mistake) → the Arabic twin.
      const twin = !ar.has(slug) ? enToAr.get(slug) : undefined;
      if (twin) return { path: canonicalEncode(`/ar/blog/${twin}`), query };
    }
  }

  // Every URL has one no-slash form, so link equity stays on one address.
  if (bare !== path && !LISTING_PATH.test(path)) return { path: bare, query };
  return undefined;
}

/**
 * Where an address finally lands, or null when it isn't redirected. Rules are
 * followed here, not by the browser, so visitors and Google always get a
 * single 301 however many rules an old address matches.
 */
export async function resolveRedirect(path: string, query = ""): Promise<string | null> {
  const seen = new Set([path + query]);
  let current: Location = { path, query };
  for (let next = await nextStep(current); next; next = await nextStep(current)) {
    const key = next.path + next.query;
    if (seen.has(key)) return null; // rules that loop: serve the page instead
    seen.add(key);
    current = next;
  }
  if (seen.size === 1) return null;
  // A Location starting with "//" (or "/\") would send visitors to another website.
  return current.path.replace(/^[\\/]{2,}/, "/") + current.query;
}

export function registerRedirects(app: Express) {
  // GET and HEAD only (HEAD is used by crawlers and link checkers).
  app.use(async (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    const target = await resolveRedirect(req.path, req.url.slice(req.path.length));
    if (target) return res.redirect(301, target);
    next();
  });
}
