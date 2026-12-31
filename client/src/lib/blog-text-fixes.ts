// House-rule fixes applied to WordPress posts when the site shows them
// (22 Dec 2026). The team is fixing the same things in WordPress
// (seo-plans/13-wordpress-blog-fixes-2026-12-22.md, Part 1); until they do,
// and if an old mistake comes back, readers and Google still see the right
// text. Once a post is fixed at the source these rules simply find nothing.
// Shared by the server render and the page.
// Keep free of "@/" imports: the server imports this file directly.
// No regex lookbehind: older iPhones (Safari before 16.4) cannot parse it.

// Writers' notes that were published by mistake, each swapped for the link
// the note asked for.
const WRITER_NOTES: Array<[RegExp, string]> = [
  [
    /The existing (?:<strong>)?True Office Cost \/ office-cost guide(?:<\/strong>)? should be linked here once its current Places permalink is confirmed\./,
    'For the full picture, see our guide to the <a href="/blog/total-cost-of-office-occupancy">true cost of an office</a>.',
  ],
  [
    /وهنا يجب ربط المقارنة بمقال (?:<strong>)?تكلفة المكتب الحقيقية: ما وراء سعر الإيجار أو سعر المتر(?:<\/strong>)? بمجرد استخدام الـ ?Permalink العربي المنشور فعليًا له\./,
    'وللصورة الكاملة، راجع مقالنا عن <a href="/ar/blog/تكلفة-المكتب-الحقيقية">تكلفة المكتب الحقيقية</a>.',
  ],
];

// Links to the rent, buy or resale FAQ, added after the sentence that raises
// the question (27 Dec 2026). Skipped once a post links to that FAQ itself.
const RESALE_FAQ = "/faqs/rent-buy-resale";
const RESALE_FAQ_LINKS: Array<[string, string]> = [
  // /blog/offices-for-sale-new-cairo
  [
    "New Cairo offers both primary sale and resale opportunities. Each has a different risk profile.",
    ` Our <a href="${RESALE_FAQ}">rent, buy or resale FAQ</a> compares them.`,
  ],
  // /blog/office-investment-yield-new-cairo
  [
    "If both rental demand and resale logic are weak, the risk is high.",
    ` Our <a href="${RESALE_FAQ}">rent, buy or resale FAQ</a> compares new and resale units.`,
  ],
];

// "Places" as a plain word, kept when it is the ordinary noun
// ("Best places to…", "Places like…"); everywhere else in these posts it is
// the brand.
const PLACES_WORD = /\bPlaces\b/g;
const NOUN_AFTER = /^\s+(?:like|to|where|that|such|in|of|near|for|around)\b/;
const NOUN_BEFORE = /\b(?:best|top|great|good|the|other|many|some|these|those)\s+$/i;

/** Brand fixes for a run of plain text (no HTML tags inside). */
export function fixBlogText(text: string): string {
  if (!text) return text;
  let out = text.replace(/بليسيز/g, "PLACES");
  out = out.replace(PLACES_WORD, (word, offset: number, whole: string) => {
    const after = whole.slice(offset + word.length, offset + word.length + 20);
    const before = whole.slice(Math.max(0, offset - 12), offset);
    return NOUN_AFTER.test(after) || NOUN_BEFORE.test(before) ? word : "PLACES";
  });
  // Stray spaces the editors left around the brand: "PLACES  في", "PLACES ،", "PLACES ."
  return out.replace(/PLACES[ \u00a0]{2,}/g, "PLACES ").replace(/PLACES[ \u00a0]+([،,.;])/g, "PLACES$1");
}

// Links pasted from an AI assistant carry a tag such as "?utm_source=chatgpt.com".
// On a link to our own pages it makes GA4 and the Leads tab count a reader who
// was already on the site as a visitor sent by ChatGPT (31 Dec 2026).
const AI_SOURCE = /^utm_source=(?:[a-z0-9-]+\.)*(?:chatgpt|openai|perplexity|claude|gemini|copilot)(?:\.[a-z.]+)?$/i;
const OWN_LINK = /^(?:https?:\/\/(?:www\.)?places-egy\.com(?=[/?#]|$)|\/(?!\/))/i;

/** One link address: AI tags go everywhere, every utm tag goes on our own pages. */
export function cleanLinkTags(href: string): string {
  const [beforeHash, ...hash] = href.split("#");
  const q = beforeHash.indexOf("?");
  if (q < 0) return href;
  const own = OWN_LINK.test(href);
  const query = beforeHash.slice(q + 1);
  const params = query.split(/&(?:amp;)?/);
  const kept = params.filter((p) => !(AI_SOURCE.test(p) || (own && /^utm_/i.test(p))));
  if (kept.length === params.length) return href;
  return beforeHash.slice(0, q) + (kept.length ? `?${kept.join("&amp;")}` : "") + (hash.length ? `#${hash.join("#")}` : "");
}

/** All fixes for a post body (WordPress-rendered HTML). */
export function fixBlogHtml(html: string): string {
  if (!html) return html;
  let out = html;
  for (const [note, replacement] of WRITER_NOTES) out = out.replace(note, replacement);
  if (!out.includes(RESALE_FAQ)) {
    for (const [sentence, link] of RESALE_FAQ_LINKS) out = out.replace(sentence, sentence + link);
  }
  // "س:" in front of Arabic FAQ questions (user decision, 4 Dec): drop it at
  // the start of a heading, also when the question sits inside <strong>.
  out = out.replace(/(<h[1-6][^>]*>(?:\s*<(?:strong|b|em|span)[^>]*>)*)\s*س\s*[:：]\s*/g, "$1");
  out = out.replace(
    /(<a\b[^>]*?\shref=)(["'])(.*?)\2/gi,
    (_m, start: string, quote: string, href: string) => start + quote + cleanLinkTags(href.replace(/&#0?38;/g, "&amp;")) + quote,
  );
  // Brand fixes in text only, never inside tags (URLs, classes, attributes).
  return out
    .split(/(<[^>]+>)/)
    .map((part) => (part.startsWith("<") ? part : fixBlogText(part)))
    .join("");
}
