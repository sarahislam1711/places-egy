// Links under every blog post to area guides and developer pages
// (client/src/lib/blog-office-links.ts).
import test from "node:test";
import assert from "node:assert/strict";
import { blogOfficeLinks } from "../client/src/lib/blog-office-links";
import { DEVELOPER_PAGE_SLUGS } from "../client/src/lib/developer-inventory";
import { LOCATION_CONTENT } from "../client/src/lib/location-content";

const paths = (html: string, lang: "en" | "ar", slug = "a-post") => blogOfficeLinks(slug, html, lang).map((l) => l.path);

test("links stay in the post's language and point at real pages", () => {
  const areas = new Set(Object.values(LOCATION_CONTENT).map((l) => l.slug));
  const samples = { en: "Maadi Maadi Maadi, Downtown Cairo ".repeat(3), ar: "الشيخ زايد والسادس من أكتوبر ".repeat(3) };
  for (const lang of ["en", "ar"] as const) {
    for (const p of [...paths("", lang), ...paths(samples[lang], lang)]) {
      assert.equal(p.startsWith("/ar/"), lang === "ar", p);
      const [kind, slug] = p.replace(/^\/ar/, "").slice(1).split("/");
      assert.ok(kind === "locations" ? areas.has(slug) : DEVELOPER_PAGE_SLUGS.has(slug), p);
    }
  }
});

test("the areas a post names decide the guides, New Cairo otherwise", () => {
  assert.ok(paths("<p>الشيخ زايد</p>".repeat(3), "ar").includes("/ar/locations/sheikh-zayed"));
  assert.ok(!paths("<p>الشيخ زايد</p>".repeat(3), "ar").includes("/ar/locations/new-cairo"));
  assert.ok(paths("<p>no area</p>", "en").includes("/locations/new-cairo"));
});

test("an encoded and a decoded slug give the same links", () => {
  const slug = "مساحة-مكتب-إداري";
  assert.deepEqual(paths("", "ar", encodeURIComponent(slug).toLowerCase()), paths("", "ar", slug));
});

test("across many posts every developer page gets a link", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 400; i++) for (const p of paths("", "ar", `post-${i}`)) seen.add(p.split("/").pop() ?? "");
  for (const d of Array.from(DEVELOPER_PAGE_SLUGS)) assert.ok(seen.has(d), `no post links to ${d}`);
});
