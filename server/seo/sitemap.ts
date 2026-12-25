// /sitemap.xml is an index of the sitemaps below, generated on request:
//   static    — hand-maintained routes + guides (from the built sitemap file)
//   locations — /locations hub, each location page, and live landing pages (/rent/new-cairo, …)
//   listings  — every published listing, lastmod from updated_at
//   blog      — WordPress posts (EN + AR, hreflang pairs), lastmod from modified
//   ar-pages  — Arabic site pages (only listed once at least one is live)
//   zh-pages, tr-pages — Chinese / Turkish site pages (same rule)
// Every page with a live twin carries en / each live language / x-default
// <xhtml:link> alternates in every one of its entries — same source as the
// <head> tags (alternatesFor in client/src/lib/i18n.ts).
import type { Express } from "express";
import { buildPostEntries, fetchAllPosts, type WpPost } from "../../script/build-sitemap";
import { getBlogData } from "./blog";
import { blogImgSrc } from "../../client/src/lib/blog-images";
import { arabicListingPath, getInventory, hasArabic } from "./data";
import { isRedirectedPath } from "../redirects";
import { builtFile, listingAlternates, SITE } from "./render";
import { DEAL_SLUGS, eligibleLandingPages, hubRows, landingRows } from "../../client/src/lib/landing-pages";
import { eligibleTypePages, typeRows } from "../../client/src/lib/type-landings";
import { projectPageCounts } from "../../client/src/lib/project-pages";
import { STORIES_HUB, publishedStories, storiesLive, storyPath } from "../../client/src/lib/customer-stories";

// Customer Stories (5 Dec): listed only once enough stories are published (indexable).
const storyPaths = (): string[] => (storiesLive() ? [STORIES_HUB, ...publishedStories().map(storyPath)] : []);
import { AR_LIVE, LIVE, alternatesFor, pathIn, type TwinLang } from "../../client/src/lib/i18n";

const XML_HEAD = `<?xml version="1.0" encoding="UTF-8"?>\n`;
const URLSET_OPEN = `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n`;
const PARTS = ["static", "locations", "listings", "blog", "ar-pages", "listings-ar", "zh-pages", "tr-pages"] as const;
const PAGE_PARTS: Record<string, TwinLang> = { "ar-pages": "ar", "zh-pages": "zh", "tr-pages": "tr" };
// Parts in the index right now: a language's sitemap only once it has pages
// (an empty sitemap in the index shows as a warning in Search Console).
export const activeParts = () =>
  PARTS.filter((p) => (!(p in PAGE_PARTS) || LIVE[PAGE_PARTS[p]].length > 0) && (p !== "listings-ar" || AR_LIVE.includes("/listings")));

const day = (iso: string | null | undefined) => (iso ? new Date(iso).toISOString().slice(0, 10) : null);
const url = (loc: string, lastmod: string | null, changefreq: string, priority: string) =>
  `  <url>\n    <loc>${loc}</loc>\n${lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : ""}` +
  `    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;

const xhtmlLinks = (path: string) =>
  alternatesFor(path, SITE)
    .map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${a.url}"/>\n`)
    .join("");

/** Add the language alternates to a <url> block whose page has an Arabic twin. */
function withAlternates(block: string): string {
  if (block.includes("<xhtml:link")) return block;
  const loc = block.match(/<loc>([^<]+)<\/loc>/)?.[1];
  if (!loc || !loc.startsWith(SITE)) return block;
  const links = xhtmlLinks(loc.slice(SITE.length) || "/");
  return links ? block.replace(/(<\/loc>\n)/, `$1${links}`) : block;
}

/**
 * One language's twins of the live pages, each with the full set of language
 * links. Area pages (/rent/new-cairo …) only while the English page exists
 * (enough stock), so the sitemap never lists a 404.
 */
async function langPagesXml(lang: TwinLang): Promise<string> {
  const live = LIVE[lang];
  const inventory = await getInventory();
  const liveLanding = new Set([...eligibleLandingPages(inventory), ...eligibleTypePages(inventory)].map((p) => p.path));
  const isArea = (p: string) => /^\/(rent|buy|income-property)\/[^/]+$/.test(p);
  // Project pages (2 Dec): every project with offices listed right now.
  const projects = live.includes("/projects") ? Array.from(projectPageCounts(inventory).keys()).map((slug) => `/projects/${slug}`) : [];
  // Customer Stories exist in English and Arabic only.
  const stories = lang === "ar" ? storyPaths() : [];
  return [...live.filter((en) => !isArea(en) || liveLanding.has(en)), ...projects, ...stories].map((en) => {
    const block = url(`${SITE}${pathIn(en, lang)}`, null, "weekly", "0.8");
    return block.replace(/(<\/loc>\n)/, `$1${xhtmlLinks(en)}`);
  }).join("\n");
}

// <url> blocks from the built sitemap, minus everything now generated live.
function staticEntries(): { staticXml: string; locationXml: string } {
  const xml = builtFile("sitemap.xml") ?? "";
  const blocks = xml.match(/<url>[\s\S]*?<\/url>/g) ?? [];
  const locOf = (b: string) => b.match(/<loc>([^<]+)<\/loc>/)?.[1] ?? "";
  const isLocation = (loc: string) => loc === `${SITE}/locations` || loc.startsWith(`${SITE}/locations/`);
  const live = (loc: string) =>
    /\/listings\/\d+/.test(loc) || /\/(ar\/)?blog\/[^/]+$/.test(loc) || isLocation(loc);
  const isBlogHub = (loc: string) => loc === `${SITE}/blog` || loc === `${SITE}/ar/blog`;
  return {
    staticXml: blocks.filter((b) => !live(locOf(b)) || isBlogHub(locOf(b))).filter((b, i, all) => all.findIndex((x) => locOf(x) === locOf(b)) === i).map((b) => `  ${b}`).join("\n"),
    locationXml: blocks.filter((b) => isLocation(locOf(b))).map((b) => `  ${b}`).join("\n"),
  };
}

const pairLinks = (pair: Array<{ hreflang: string; url: string }>) =>
  pair.map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${a.url}"/>\n`).join("");

async function listingsXml(): Promise<string> {
  const rows = await getInventory();
  return rows
    .map((l) => url(`${SITE}${l.path}`, day(l.updated_at ?? l.created_at), "weekly", "0.8").replace(/(<\/loc>\n)/, `$1${pairLinks(listingAlternates(l))}`))
    .join("\n");
}

// Arabic listing pages (29 Nov): only listings whose Arabic text exists.
async function listingsArXml(): Promise<string> {
  const rows = (await getInventory()).filter(hasArabic);
  return rows
    .map((l) => url(`${SITE}${arabicListingPath(l)}`, day(l.updated_at ?? l.created_at), "weekly", "0.8").replace(/(<\/loc>\n)/, `$1${pairLinks(listingAlternates(l))}`))
    .join("\n");
}

const BLOG_TTL = 10 * 60_000;
let blogCache: { at: number; xml: string } | null = null;

async function blogXml(): Promise<string> {
  if (blogCache && Date.now() - blogCache.at < BLOG_TTL) return blogCache.xml;
  try {
    const [enAll, ar]: [WpPost[], WpPost[]] = await Promise.all([fetchAllPosts("en"), fetchAllPosts("ar")]);
    // Posts that now 301 elsewhere (merged into a guide) stay out of the sitemap.
    const en = enAll.filter((p) => !isRedirectedPath(`/blog/${p.slug}`));
    const enSlugs = new Map(en.map((p) => [p.id, p.slug]));
    const arSlugs = new Map(ar.map((p) => [p.id, p.slug]));
    // Each post's picture (the same copy its page shows), for Google Images.
    const data = await getBlogData().catch(() => null);
    const imagesFor = (lang: "en" | "ar") =>
      new Map((data?.[lang] ?? []).filter((p) => p.featuredImage).map((p) => [p.slug, blogImgSrc(p.featuredImage!, 1024)] as const));
    const xml = [
      buildPostEntries(en, { lang: "en", translationSlugs: arSlugs, images: imagesFor("en") }),
      buildPostEntries(ar, { lang: "ar", translationSlugs: enSlugs, images: imagesFor("ar") }),
    ].join("\n");
    blogCache = { at: Date.now(), xml };
    return xml;
  } catch (err) {
    console.warn("[seo] blog sitemap: WordPress unreachable", err);
    return blogCache?.xml ?? "";
  }
}

async function landingXml(): Promise<string> {
  const inventory = await getInventory();
  // Deal hubs (/rent, /buy, /income-property) for every deal type with stock.
  const hubs = DEAL_SLUGS.filter((d) => hubRows(inventory, d).length > 0).map((d) => {
    const latest = hubRows(inventory, d).reduce<string | null>((m, l) => ((l.updated_at ?? "") > (m ?? "") ? l.updated_at : m), null);
    return url(`${SITE}/${d}`, day(latest), "daily", "0.9");
  });
  // Project pages (2 Dec): only projects with offices listed right now.
  const projects = Array.from(projectPageCounts(inventory).keys()).map((slug) => url(`${SITE}/projects/${slug}`, null, "weekly", "0.8"));
  const stories = storyPaths().map((p) => url(`${SITE}${p}`, null, "monthly", "0.7"));
  return hubs.join("\n") + "\n" + (projects.length ? projects.join("\n") + "\n" : "") + (stories.length ? stories.join("\n") + "\n" : "") + eligibleLandingPages(inventory)
    .map((p) => {
      const rows = landingRows(inventory, p.deal, p.loc);
      const latest = rows.reduce<string | null>((m, l) => ((l.updated_at ?? "") > (m ?? "") ? l.updated_at : m), null);
      return url(`${SITE}${p.path}`, day(latest), "daily", "0.9");
    })
    .concat(
      // Office-type pages (19 Dec): small and furnished offices for rent.
      eligibleTypePages(inventory).map((p) => {
        const latest = typeRows(inventory, p.type).reduce<string | null>((m, l) => ((l.updated_at ?? "") > (m ?? "") ? l.updated_at : m), null);
        return url(`${SITE}${p.path}`, day(latest), "daily", "0.8");
      }),
    )
    .join("\n");
}

async function part(name: (typeof PARTS)[number]): Promise<string> {
  if (name === "listings") return listingsXml();
  if (name === "listings-ar") return listingsArXml();
  if (name === "blog") return blogXml();
  if (name in PAGE_PARTS) return langPagesXml(PAGE_PARTS[name]);
  const { staticXml, locationXml } = staticEntries();
  const xml = name === "static" ? staticXml : [locationXml, await landingXml()].filter(Boolean).join("\n");
  return xml.replace(/<url>[\s\S]*?<\/url>/g, withAlternates);
}

export function registerSitemapRoutes(app: Express): void {
  app.get("/sitemap.xml", (_req, res) => {
    const today = new Date().toISOString().slice(0, 10);
    const body =
      XML_HEAD +
      `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      activeParts().map((p) => `  <sitemap>\n    <loc>${SITE}/sitemap-${p}.xml</loc>\n    <lastmod>${today}</lastmod>\n  </sitemap>`).join("\n") +
      `\n</sitemapindex>\n`;
    res.setHeader("Cache-Control", "public, max-age=600");
    res.type("application/xml").send(body);
  });

  app.get("/sitemap-:name.xml", async (req, res, next) => {
    const name = String(req.params.name) as (typeof PARTS)[number];
    if (!activeParts().includes(name)) return next();
    try {
      const entries = await part(name);
      res.setHeader("Cache-Control", "public, max-age=600");
      res.type("application/xml").send(`${XML_HEAD}${URLSET_OPEN}${entries}\n</urlset>\n`);
    } catch (err) {
      console.warn(`[seo] sitemap-${name} failed`, err);
      next(err);
    }
  });
}
