import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { blogImageAlt, blogImgSrcSet, blogImgVariant, blogOgImage, isProxiedBlogImage } from "../client/src/lib/blog-images";
import { makeVariant, parseVariant } from "../server/wp-images";

const IMG = "https://places-egy.com/wp-img/2026/10/24.png";

test("blog image addresses: only /wp-img photos get sized copies", () => {
  assert.equal(isProxiedBlogImage(IMG), true);
  assert.equal(isProxiedBlogImage("https://places-egy.com/images/hero.jpg"), false);
  assert.equal(isProxiedBlogImage("https://places-egy.com/wp-img/2026/10/logo.svg"), false);
  assert.equal(blogImgVariant(IMG, 640), `${IMG}?w=640&fmt=webp&v=2`);
  assert.equal(blogImgVariant("https://example.com/a.png", 640), "https://example.com/a.png");
  assert.equal(blogOgImage(IMG), `${IMG}?w=1200&h=630&fmt=jpg&v=2`);
  assert.equal(blogOgImage(null), null);
});

test("srcset stops at the original's width", () => {
  const set = blogImgSrcSet(IMG, 1200)!;
  assert.match(set, /\?w=320&fmt=webp&v=2 320w/);
  assert.match(set, /\?w=1200&fmt=webp&v=2 1200w$/);
  assert.doesNotMatch(set, /1600w/);
  assert.match(blogImgSrcSet(IMG, 2064)!, /1600w$/);
  assert.equal(blogImgSrcSet("https://example.com/a.png", 1200), undefined);
});

test("proxy: widths round up to the fixed set; only the share card is cropped", () => {
  assert.deepEqual(parseVariant({ w: "640", fmt: "webp" }), { w: 640, h: null, fmt: "webp" });
  assert.deepEqual(parseVariant({ w: "500" }), { w: 640, h: null, fmt: "webp" });
  assert.deepEqual(parseVariant({ w: "9999", fmt: "jpg" }), { w: 1600, h: null, fmt: "jpg" });
  assert.deepEqual(parseVariant({ w: "1200", h: "630", fmt: "jpg" }), { w: 1200, h: 630, fmt: "jpg" });
  assert.deepEqual(parseVariant({ w: "640", h: "630" }), { w: 640, h: null, fmt: "webp" });
  assert.equal(parseVariant({}), null);
  assert.equal(parseVariant({ w: "abc" }), null);
});

test("proxy: makes a small WebP, never wider than the original, and a 1200×630 JPEG card", async () => {
  const png = await sharp({ create: { width: 2064, height: 1080, channels: 4, background: { r: 200, g: 150, b: 100, alpha: 1 } } })
    .png()
    .toBuffer();
  const small = await makeVariant(png, { w: 320, h: null, fmt: "webp" });
  const meta = await sharp(small.body).metadata();
  assert.equal(small.type, "image/webp");
  assert.equal(meta.width, 320);
  assert.ok(small.body.length < png.length);

  const card = await makeVariant(png, { w: 1200, h: 630, fmt: "jpg" });
  const cardMeta = await sharp(card.body).metadata();
  assert.equal(card.type, "image/jpeg");
  assert.equal(cardMeta.width, 1200);
  assert.equal(cardMeta.height, 630);

  const tiny = await sharp({ create: { width: 300, height: 157, channels: 3, background: "#888" } }).png().toBuffer();
  const notUpscaled = await sharp((await makeVariant(tiny, { w: 1024, h: null, fmt: "webp" })).body).metadata();
  assert.equal(notUpscaled.width, 300);
});

test("alt text: Arabic pages never get an English-only alt", () => {
  assert.equal(blogImageAlt("Bare core and shell office floor", "ما هو الكور اند شل؟", "ar"), "ما هو الكور اند شل؟");
  assert.equal(blogImageAlt("مكتب إداري بإطلالة", "عنوان", "ar"), "مكتب إداري بإطلالة");
  assert.equal(blogImageAlt("Bare core and shell office floor", "Title", "en"), "Bare core and shell office floor");
  assert.equal(blogImageAlt("", "Title", "en"), "Title");
});

test("blog FAQ: questions and answers from the FAQ section only", async () => {
  const { extractBlogFaq } = await import("../client/src/lib/blog-faq");
  const html = `<h2>Intro</h2><h3>Not a question</h3><p>x</p>` +
    `<h2>Frequently asked questions about South 90</h2>` +
    `<h3>What is <strong>core &amp; shell</strong>?</h3><p>A bare unit.</p><ul><li>No ceiling</li></ul>` +
    `<h3>Is AC included?</h3><p>Usually not.</p><h2>Related</h2><h3>Other</h3><p>y</p>`;
  assert.deepEqual(extractBlogFaq(html), [
    { question: "What is core & shell ?", answer: "A bare unit. No ceiling" },
    { question: "Is AC included?", answer: "Usually not." },
  ]);
  assert.equal(extractBlogFaq(`<h2>أسئلة شائعة عن التسعين</h2><h3>س1؟</h3><p>ج1</p><h3>س2؟</h3><p>ج2</p>`).length, 2);
  assert.deepEqual(extractBlogFaq(`<h2>FAQ</h2><h3>Only one?</h3><p>yes</p>`), []);
});

test("blog authors: by post, then topic, Person schema with the team page as url", async () => {
  const { blogAuthorFor, blogAuthorSchema } = await import("../client/src/lib/blog-authors");
  assert.equal(blogAuthorFor("office-lease-early-termination", "", "en").name, "Dalia Ramadan");
  assert.equal(blogAuthorFor("north-90-street-offices", "", "en").name, "Mohamed Khaled");
  assert.equal(blogAuthorFor("x", "أسئلة عن التسعين الشمالي", "ar").name, "Mohamed Khaled");
  // A post's own entry wins over its topic, also when the slug arrives encoded.
  assert.equal(blogAuthorFor("offices-for-sale-new-cairo", "", "en").name, "Ahmed Khaled");
  assert.equal(blogAuthorFor(encodeURIComponent("شراء-ام-ايجار-مكتب"), "تكلفة الإيجار", "ar").name, "Ahmed Khaled");
  const s = blogAuthorSchema(blogAuthorFor("x", "y", "ar"), "ar") as Record<string, unknown>;
  assert.equal(s["@type"], "Person");
  assert.equal(s.url, "https://places-egy.com/ar/why-places#team");
});

test("post dates: Arabic month names on Arabic posts, Latin digits in both", async () => {
  const { formatPostDate } = await import("../client/src/lib/blog");
  assert.equal(formatPostDate("2026-11-30T10:00:00", "en"), "30 November 2026");
  assert.equal(formatPostDate("2026-11-30T10:00:00", "ar").replace(/\u200f/g, ""), "30 نوفمبر 2026");
});
