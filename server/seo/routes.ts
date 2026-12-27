import type { Express, Request, Response, NextFunction } from "express";
import { renderDealHubIntl, renderHomeIntl, renderLandingIntl, renderListingIntl, renderListingsIndexIntl, renderLocationIntl } from "./render-intl";
import { listingAlternates, renderDealHub, renderDealHubAr, renderProject, renderProjectAr, renderHomeAr, renderLocationAr, renderDeveloperAr, renderLandingAr, renderTypeLanding, renderDeveloper, renderHome, renderLanding, renderListing, renderListingAr, renderListingsIndex, renderListingsIndexAr, listingsShowDefaultOrder, renderLocation, renderNotFound, setDistPath, shell } from "./render";
import { findBlogPost, getBlogData, renderBlogHub, renderBlogPost, type BlogLang } from "./blog";
import { getListingById, hasArabic } from "./data";
import { isBlogCategory } from "./known-routes";
import { registerSitemapRoutes } from "./sitemap";
import { renderStoriesHub, renderStory } from "./customer-stories";
import { ensureAlternates } from "./html";
import { alternatesFor } from "../../client/src/lib/i18n";

// Server-rendered pages. Registered before express.static so they win over
// build-time files. On any error, fall through to the normal static/SPA path.
export function registerSeoRoutes(app: Express, distPath: string): void {
  setDistPath(distPath);

  // Cloudflare's page rule rewrites /listings to "//listings/index.html"
  // (double slash), which no route matches. Collapse leading slashes first.
  app.use((req, _res, next) => {
    if (req.url.startsWith("//")) req.url = req.url.replace(/^\/+/, "/");
    next();
  });

  registerSitemapRoutes(app);

  // `pair` overrides the path-based hreflang (listing pages are paired one by
  // one: only when their Arabic text exists). An empty pair = no hreflang.
  type Pair = Array<{ hreflang: string; url: string }>;
  const send = (render: (req: Request) => Promise<string | null | { html: string; pair: Pair }>) =>
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const out = await render(req);
        if (out === null) return next();
        const rendered = typeof out === "string" ? out : out.html;
        // Pages with a live Arabic twin carry en / ar / x-default hreflang.
        // Cloudflare rewrites some paths to ".../index.html" (e.g. /listings):
        // pair them under their real address.
        const pagePath = req.path.replace(/\/index\.html$/, "") || "/";
        const html = ensureAlternates(rendered, typeof out === "string" ? alternatesFor(pagePath) : out.pair);
        res.setHeader("Cache-Control", "no-cache");
        res.type("html").send(html);
      } catch (err) {
        console.warn(`[seo] render failed for ${req.path}:`, err);
        next();
      }
    };

  app.get(["/", "/index.html"], send(() => renderHome()));
  // Arabic home (29 Nov).
  app.get("/ar", send(() => renderHomeAr()));
  // Cloudflare's page rule rewrites /listings to /listings/index.html at the edge.
  app.get(["/listings", "/listings/index.html"], send((req) => renderListingsIndex(1, listingsShowDefaultOrder(req.query))));
  // Page 1 never gets here: redirects.ts sends it to /listings.
  app.get("/listings/page/:n", (req, res, next) => {
    const n = Number(req.params.n);
    if (!Number.isInteger(n) || String(n) !== req.params.n) return next();
    return send((r) => renderListingsIndex(n, listingsShowDefaultOrder(r.query)))(req, res, next);
  });
  // listing-redirect.ts runs first: unknown ids and non-canonical slugs never get here.
  app.get(
    "/listings/:idSlug",
    send(async (req) => {
      const id = Number(String(req.params.idSlug).split("-")[0]);
      if (!Number.isInteger(id) || id <= 0) return null;
      const listing = await getListingById(id);
      if (!listing || listing.path !== req.path) return null;
      return { html: await renderListing(listing), pair: listingAlternates(listing) };
    }),
  );
  // Arabic listing pages (29 Nov): same rules as English, under /ar.
  app.get(["/ar/listings", "/ar/listings/index.html"], send((req) => renderListingsIndexAr(1, listingsShowDefaultOrder(req.query))));
  app.get("/ar/listings/page/:n", (req, res, next) => {
    const n = Number(req.params.n);
    if (!Number.isInteger(n) || String(n) !== req.params.n) return next();
    return send((r) => renderListingsIndexAr(n, listingsShowDefaultOrder(r.query)))(req, res, next);
  });
  app.get(
    "/ar/listings/:idSlug",
    send(async (req) => {
      const id = Number(String(req.params.idSlug).split("-")[0]);
      if (!Number.isInteger(id) || id <= 0) return null;
      const listing = await getListingById(id);
      if (!listing || `/ar${listing.path}` !== req.path || !hasArabic(listing)) return null;
      return { html: await renderListingAr(listing), pair: listingAlternates(listing) };
    }),
  );
  // Chinese and Turkish listing pages (19 Dec): noindex, no hreflang (empty
  // pair). listing-redirect.ts already sent untranslated ones to English.
  for (const lang of ["zh", "tr"] as const) {
    app.get(
      `/${lang}/listings/:idSlug`,
      send(async (req) => {
        const id = Number(String(req.params.idSlug).split("-")[0]);
        if (!Number.isInteger(id) || id <= 0) return null;
        const listing = await getListingById(id);
        if (!listing || `/${lang}${listing.path}` !== req.path) return null;
        const html = await renderListingIntl(lang, listing);
        return html ? { html, pair: [] } : null;
      }),
    );
  }
  // Blog (EN + AR), rendered from WordPress on request (10-minute cache, refreshed
  // in the background) so a newly published post is a proper page right away,
  // not after the next deploy. Any miss or failure falls through to the
  // build-time page (express.static) exactly as before.
  void getBlogData(); // warm the cache at startup
  const blogHub = (lang: BlogLang) =>
    send(async () => {
      const data = await getBlogData();
      return data ? renderBlogHub(shell(), lang, data) : null;
    });
  const blogPost = (lang: BlogLang) =>
    send(async (req) => {
      const data = await getBlogData();
      const post = data && findBlogPost(data, lang, String(req.params.slug));
      return data && post ? renderBlogPost(shell(), post, lang, data) : null;
    });
  app.get(["/blog", "/blog/index.html"], blogHub("en"));
  app.get(["/ar/blog", "/ar/blog/index.html"], blogHub("ar"));
  // Category pages show the same posts as the hub, so they carry the hub's title
  // and canonical (not the homepage's). Unknown categories stay a real 404.
  for (const [route, lang] of [["/blog/category/:category", "en"], ["/ar/blog/category/:category", "ar"]] as const) {
    app.get(route, async (req, res, next) => {
      if (!(await isBlogCategory(String(req.params.category)))) return next();
      return blogHub(lang)(req, res, next);
    });
  }
  app.get("/blog/:slug", blogPost("en"));
  app.get("/ar/blog/:slug", blogPost("ar"));
  app.get("/locations/:slug", send((req) => renderLocation(String(req.params.slug))));
  // Arabic area guides (29 Nov).
  app.get("/ar/locations/:slug", send((req) => renderLocationAr(String(req.params.slug))));
  app.get("/developers/:slug", send((req) => renderDeveloper(String(req.params.slug))));
  // Arabic developer pages (29 Nov).
  app.get("/ar/developers/:slug", send((req) => renderDeveloperAr(String(req.params.slug))));
  // Project pages (2 Dec): only while the project has offices listed; otherwise a real 404.
  for (const [route, render, lang] of [
    ["/projects/:slug", renderProject, "en"],
    ["/ar/projects/:slug", renderProjectAr, "ar"],
  ] as const) {
    app.get(route, async (req, res, next) => {
      try {
        const html = await render(String(req.params.slug));
        res.setHeader("Cache-Control", "no-cache");
        if (html === null) return res.status(404).type("html").send(renderNotFound("404", lang));
        res.type("html").send(ensureAlternates(html, alternatesFor(req.path)));
      } catch (err) {
        console.warn(`[seo] render failed for ${req.path}:`, err);
        next();
      }
    });
  }
  // Customer Stories (5 Dec): only published stories; none → a real 404.
  for (const [route, render, lang] of [
    ["/customer-stories", () => Promise.resolve(renderStoriesHub("en")), "en"],
    ["/ar/customer-stories", () => Promise.resolve(renderStoriesHub("ar")), "ar"],
    ["/customer-stories/:slug", (slug: string) => renderStory(slug, "en"), "en"],
    ["/ar/customer-stories/:slug", (slug: string) => renderStory(slug, "ar"), "ar"],
  ] as const) {
    app.get(route, async (req, res, next) => {
      try {
        const html = await render(String((req.params as Record<string, string>).slug ?? ""));
        res.setHeader("Cache-Control", "no-cache");
        if (html === null) return res.status(404).type("html").send(renderNotFound("404", lang));
        res.type("html").send(ensureAlternates(html, alternatesFor(req.path)));
      } catch (err) {
        console.warn(`[seo] render failed for ${req.path}:`, err);
        next();
      }
    });
  }
  // Deal hubs: every available office for rent / for sale / income property in Cairo.
  app.get(["/rent", "/buy", "/income-property"], send((req) => renderDealHub(req.path.slice(1))));
  // Chinese and Turkish pilot (14 Dec): home, rent hub, New Cairo rent page.
  // Only the pages in INTL_PAGES (i18n.ts) exist; anything else under /zh or
  // /tr falls through to the SPA's 404. hreflang comes from render-intl
  // (none until the page is live), so these skip ensureAlternates.
  for (const lang of ["zh", "tr"] as const) {
    const sendIntl = (render: (req: Request) => Promise<string | null>) => async (req: Request, res: Response, next: NextFunction) => {
      try {
        const html = await render(req);
        res.setHeader("Cache-Control", "no-cache");
        if (html === null) return res.status(404).type("html").send(renderNotFound("404"));
        res.type("html").send(html);
      } catch (err) {
        console.warn(`[seo] render failed for ${req.path}:`, err);
        next();
      }
    };
    app.get(`/${lang}`, sendIntl(() => renderHomeIntl(lang)));
    app.get([`/${lang}/rent`, `/${lang}/buy`, `/${lang}/income-property`], sendIntl((req) => renderDealHubIntl(lang, req.path.split("/")[2])));
    app.get([`/${lang}/rent/:loc`, `/${lang}/buy/:loc`, `/${lang}/income-property/:loc`], sendIntl((req) => renderLandingIntl(lang, req.path.split("/")[2], String(req.params.loc))));
    app.get(`/${lang}/locations/:slug`, sendIntl((req) => renderLocationIntl(lang, String(req.params.slug))));
    // Listings hub (27 Dec). Page 1 at /{lang}/listings only.
    app.get([`/${lang}/listings`, `/${lang}/listings/index.html`], sendIntl((req) => renderListingsIndexIntl(lang, 1, listingsShowDefaultOrder(req.query))));
    app.get(`/${lang}/listings/page/:n`, (req, res, next) => {
      const n = Number(req.params.n);
      if (!Number.isInteger(n) || n < 2 || String(n) !== req.params.n) return next();
      return sendIntl((r) => renderListingsIndexIntl(lang, n, listingsShowDefaultOrder(r.query)))(req, res, next);
    });
  }
  // Arabic twins of the hubs (28 Nov).
  app.get(["/ar/rent", "/ar/buy", "/ar/income-property"], send((req) => renderDealHubAr(req.path.split("/")[2])));
  // Office-type pages (19 Dec): small and furnished offices for rent, EN + AR.
  // Registered before the area-page pattern so /rent/small-offices isn't read as a place.
  app.get(["/rent/small-offices", "/rent/furnished-offices", "/ar/rent/small-offices", "/ar/rent/furnished-offices"], async (req, res, next) => {
    try {
      const isAr = req.path.startsWith("/ar/");
      const html = await renderTypeLanding(req.path.split("/").pop()!, isAr ? "ar" : "en");
      res.setHeader("Cache-Control", "no-cache");
      if (html === null) return res.status(404).type("html").send(renderNotFound("404", isAr ? "ar" : "en"));
      res.type("html").send(ensureAlternates(html, alternatesFor(req.path)));
    } catch (err) {
      console.warn(`[seo] render failed for ${req.path}:`, err);
      next();
    }
  });
  // Arabic twins of the area pages (29 Nov): same 404 rule as English.
  app.get(["/ar/rent/:loc", "/ar/buy/:loc", "/ar/income-property/:loc"], async (req, res, next) => {
    try {
      const html = await renderLandingAr(req.path.split("/")[2], String(req.params.loc));
      res.setHeader("Cache-Control", "no-cache");
      if (html === null) return res.status(404).type("html").send(renderNotFound("404", "ar"));
      res.type("html").send(ensureAlternates(html, alternatesFor(req.path)));
    } catch (err) {
      console.warn(`[seo] render failed for ${req.path}:`, err);
      next();
    }
  });
  // Search landing pages (/rent/new-cairo, /buy/new-cairo, …). A page exists only
  // while it has enough available units; otherwise it's a real 404.
  app.get(["/rent/:loc", "/buy/:loc", "/income-property/:loc"], async (req, res, next) => {
    try {
      const html = await renderLanding(req.path.split("/")[1], String(req.params.loc));
      res.setHeader("Cache-Control", "no-cache");
      if (html === null) return res.status(404).type("html").send(renderNotFound("404"));
      res.type("html").send(ensureAlternates(html, alternatesFor(req.path)));
    } catch (err) {
      console.warn(`[seo] render failed for ${req.path}:`, err);
      next();
    }
  });
}
