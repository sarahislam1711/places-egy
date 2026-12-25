// Run: npm test
// Every old address must reach its final page in ONE hop (audit, 25 Dec 2026).
// Each address below goes through the real middleware; following the answer a
// second time must never give another redirect.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo } from "node:net";
import express from "express";

process.env.WORDPRESS_API_URL = "https://wp.test/wp-json/wp/v2";
process.env.SUPABASE_URL = "https://db.test";
process.env.SUPABASE_SERVICE_ROLE_KEY = "test-key";

// WordPress and the database, without the network.
const POSTS = {
  en: [{ id: 1, slug: "english-post", translations: { ar: 2 } }],
  ar: [{ id: 2, slug: encodeURIComponent("مقال-عربي") }],
};
const LISTING_73 = {
  id: 73, title: "Building for Rent", property_type: "admin", location: "New Cairo", area_sqm: 1200, title_ar: "مبنى للإيجار",
};
globalThis.fetch = (async (input: string | URL | Request) => {
  const url = new URL(input instanceof Request ? input.url : String(input));
  if (url.hostname === "wp.test" && url.pathname.endsWith("/categories")) {
    return Response.json([{ slug: "admin-offices" }, { slug: encodeURIComponent("المكاتب-الإدارية") }]);
  }
  if (url.hostname === "wp.test") return Response.json(url.searchParams.get("lang") === "ar" ? POSTS.ar : POSTS.en);
  if (url.hostname === "db.test" && url.pathname.endsWith("/listings")) {
    return Response.json(url.searchParams.get("id") === "eq.73" ? [LISTING_73] : []);
  }
  throw new Error(`unexpected request: ${url}`);
}) as typeof fetch;

const { PERMANENT_REDIRECTS, registerRedirects } = await import("../server/redirects");
const { registerListingRedirects } = await import("../server/listing-redirect");

const app = express();
registerRedirects(app);
registerListingRedirects(app);
app.use((_req, res) => void res.status(200).end());
let server: http.Server;
before(() => new Promise<void>((done) => void (server = app.listen(0, done))));
after(() => void server.close());

/** One request, no following. node:http sends the path exactly as written. */
function request(path: string): Promise<{ status: number; location: string | null }> {
  return new Promise((resolve, reject) => {
    http
      .get({ port: (server.address() as AddressInfo).port, path, agent: false }, (res) => {
        res.resume();
        resolve({ status: res.statusCode!, location: res.headers.location ?? null });
      })
      .on("error", reject);
  });
}

/** The final address; fails when it takes more than one hop. */
async function landsOn(from: string): Promise<string> {
  const first = await request(encodeURI(from));
  if (!first.location) return from;
  const second = await request(first.location);
  assert.equal(second.location, null, `chain: ${from} → ${first.location} → ${second.location}`);
  return decodeURIComponent(first.location);
}

test("every entry in the redirect table lands in one hop, in every form it is linked", async () => {
  for (const [from, to] of Object.entries(PERMANENT_REDIRECTS)) {
    assert.equal(await landsOn(from), to);
    assert.equal(await landsOn(`${from}/`), to);
    assert.equal(await landsOn(`${from}/?utm_source=x`), `${to}?utm_source=x`);
    if (/^(\/ar)?\/blog\//.test(from)) {
      const old = `/resources${from.replace(/^\/ar/, "")}`;
      assert.notEqual(await landsOn(old), old);
      await landsOn(`${old}/`);
    }
  }
});

test("moved sections, retired categories and trailing slashes take one hop", async () => {
  const en = "/blog/category/admin-offices";
  const ar = "/ar/blog/category/المكاتب-الإدارية";
  const cases: Record<string, string> = {
    "/resources/blog/": "/blog",
    "/resources/faqs/": "/faqs",
    "/resources/glossary/": "/glossary",
    "/ar/glossary/": "/ar/guides",
    "/listings/page/1/": "/listings",
    "/ar/listings/page/1/": "/ar/listings",
    "/blog/category/uncategorized/": en,
    "/blog/category/uncategorized-en": en,
    "/blog/?category=guides": en,
    "/blog?category=admin-offices": en,
    // No category, or one that doesn't exist: the blog, never a missing page.
    "/blog?category=": "/blog",
    "/blog/?category=": "/blog",
    "/blog?category=no-such-category": "/blog",
    "/blog/category": "/blog",
    "/blog/category/": "/blog",
    "/resources/blog?category=": "/blog",
    "/ar/blog?category=": "/ar/blog",
    "/ar/blog/category/": "/ar/blog",
    "/resources/blog?category=guides": en,
    "/resources/blog/?category=guides": en,
    "/resources/blog/category/guides/": en,
    "/ar/blog/category/guides/": ar,
    "/ar/blog/?category=أدلة": ar,
    "/zh/rent/": "/zh/rent",
    "/tr/rent/": "/tr/rent",
  };
  for (const [from, to] of Object.entries(cases)) assert.equal(await landsOn(from), to, from);
});

test("blog posts asked for under the wrong language take one hop", async () => {
  for (const from of ["/blog/مقال-عربي", "/blog/مقال-عربي/", "/resources/blog/مقال-عربي/", "/ar/blog/english-post", "/ar/blog/english-post/"]) {
    assert.equal(await landsOn(from), "/ar/blog/مقال-عربي", from);
  }
});

test("old, merged and deleted listing addresses take one hop, with or without a slash", async () => {
  for (const slash of ["", "/"]) {
    assert.equal(await landsOn(`/listings/73-old-name${slash}`), "/listings/73-building-for-rent");
    assert.equal(await landsOn(`/ar/listings/73-old-name${slash}`), "/ar/listings/73-building-for-rent");
    assert.equal(await landsOn(`/listings/246-copy${slash}`), "/listings/73-building-for-rent");
    assert.equal(await landsOn(`/ar/listings/246-copy${slash}`), "/ar/listings/73-building-for-rent");
    assert.equal(await landsOn(`/tr/listings/246-copy${slash}`), "/listings/73-building-for-rent");
    assert.equal(await landsOn(`/zh/listings/99999-office-maadi${slash}`), "/locations/maadi");
  }
  assert.equal(await landsOn("/listings/73-building-for-rent/"), "/listings/73-building-for-rent");
  assert.equal((await request("/listings/99999-office/")).status, 410);
});

test("live pages are served, not redirected", async () => {
  for (const path of ["/", "/listings", "/listings/page/2", "/blog", "/blog/category/admin-offices", "/blog/english-post", "/ar/blog/مقال-عربي", "/listings/73-building-for-rent"]) {
    assert.deepEqual(await request(encodeURI(path)), { status: 200, location: null }, path);
  }
});

test("a redirect never leaves the site", async () => {
  for (const path of ["//example.com/", "///example.com/", "/\\example.com/", "/resources/blog//example.com/"]) {
    const { location } = await request(path);
    assert.equal(new URL(location ?? "/", "https://places-egy.com").host, "places-egy.com", path);
  }
});
