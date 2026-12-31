import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanLinkTags, fixBlogHtml, fixBlogText } from "../client/src/lib/blog-text-fixes";

test("brand: بليسيز and Places become PLACES", () => {
  assert.equal(fixBlogText("كيف تساعد بليسيز الشركات"), "كيف تساعد PLACES الشركات");
  assert.equal(fixBlogText("How Places evaluates office AC systems"), "How PLACES evaluates office AC systems");
  assert.equal(fixBlogText("At Places, we help"), "At PLACES, we help");
  assert.equal(fixBlogText("في Places ، لا نبدأ"), "في PLACES، لا نبدأ");
  assert.equal(fixBlogText("كيف تساعدك Places  في القرار"), "كيف تساعدك PLACES في القرار");
});

test("brand: the ordinary noun is left alone", () => {
  assert.equal(fixBlogText("Best Places to rent in Cairo"), "Best Places to rent in Cairo");
  assert.equal(fixBlogText("Places like Maadi"), "Places like Maadi");
});

test("brand: only text changes, never URLs or attributes", () => {
  const html = '<a href="https://example.com/Places" title="Places">contact Places</a>';
  assert.equal(fixBlogHtml(html), '<a href="https://example.com/Places" title="Places">contact PLACES</a>');
});

test("Arabic FAQ headings lose the س: prefix", () => {
  assert.equal(fixBlogHtml('<h3 class="x">س: هل فترة السماح كافية؟</h3>'), '<h3 class="x">هل فترة السماح كافية؟</h3>');
  assert.equal(fixBlogHtml("<h3><strong>س: ما هي فترة السماح؟</strong></h3>"), "<h3><strong>ما هي فترة السماح؟</strong></h3>");
  assert.equal(fixBlogHtml("<p>س: نص عادي</p>"), "<p>س: نص عادي</p>");
});

test("published writers' notes become the links they asked for", () => {
  const en = fixBlogHtml(
    "<p>Beyond the rent. The existing <strong>True Office Cost / office-cost guide</strong> should be linked here once its current Places permalink is confirmed.</p>",
  );
  assert.match(en, /href="\/blog\/total-cost-of-office-occupancy"/);
  assert.doesNotMatch(en, /should be linked/);
  const ar = fixBlogHtml(
    "<p>وهنا يجب ربط المقارنة بمقال <strong>تكلفة المكتب الحقيقية: ما وراء سعر الإيجار أو سعر المتر</strong> بمجرد استخدام الـPermalink العربي المنشور فعليًا له.</p>",
  );
  assert.match(ar, /href="\/ar\/blog\/تكلفة-المكتب-الحقيقية"/);
  assert.doesNotMatch(ar, /Permalink/);
});

test("posts on buying link to the rent, buy or resale FAQ, once", () => {
  const post = "<p>New Cairo offers both primary sale and resale opportunities. Each has a different risk profile.</p>";
  const once = fixBlogHtml(post);
  assert.equal(once.split('href="/faqs/rent-buy-resale"').length - 1, 1);
  // Already linked (in WordPress, or by an earlier pass): nothing is added.
  assert.equal(fixBlogHtml(once), once);
});

test("links: AI tags are removed, real parameters stay", () => {
  assert.equal(cleanLinkTags("https://places-egy.com/blog/x?utm_source=chatgpt.com"), "https://places-egy.com/blog/x");
  assert.equal(cleanLinkTags("/ar/blog/x?utm_source=chatgpt.com#faq"), "/ar/blog/x#faq");
  assert.equal(cleanLinkTags("https://a.edu/f.pdf?utm_source=chatgpt.com"), "https://a.edu/f.pdf");
  assert.equal(cleanLinkTags("https://a.edu/?id=2&amp;utm_source=chatgpt.com&amp;b=1"), "https://a.edu/?id=2&amp;b=1");
  assert.equal(cleanLinkTags("https://a.edu/?utm_source=newsletter"), "https://a.edu/?utm_source=newsletter");
  assert.equal(cleanLinkTags("/tools?utm_source=blog&utm_medium=post"), "/tools");
  assert.equal(cleanLinkTags("https://places-egy.com.evil.com/?utm_medium=x"), "https://places-egy.com.evil.com/?utm_medium=x");
  assert.equal(
    fixBlogHtml('<p><a class="b" href="https://places-egy.com/blog/x?a=1&#038;utm_source=chatgpt.com">x</a></p>'),
    '<p><a class="b" href="https://places-egy.com/blog/x?a=1">x</a></p>',
  );
});
