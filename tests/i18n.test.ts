// Run: npm test
// Language core (client/src/lib/i18n.ts): four languages since 14 Dec. These
// tests pin two things: the Arabic site behaves exactly as before, and
// Chinese / Turkish only appear for pages switched on in their live lists.
import test from "node:test";
import assert from "node:assert/strict";
import {
  AR_LIVE,
  INTL_PAGES,
  ZH_LIVE,
  TR_LIVE,
  LANG_INFO,
  alternatesFor,
  arabicPath,
  areaPageHref,
  englishPath,
  hasArabicTwin,
  hasTwin,
  builtInIntl,
  langOfPath,
  liveLangs,
  localHref,
  pathIn,
  pathInLang,
  textLang,
  twinPath,
} from "../client/src/lib/i18n";
import { injectMeta, withoutGoogleFonts } from "../server/seo/html";

const SITE = "https://places-egy.com";

/** Switch pages on in a language for one test, then put the list back. */
function withLive(list: readonly string[], paths: string[], run: () => void) {
  const arr = list as string[];
  const before = arr.slice();
  // The list holds exactly these paths while the test runs.
  arr.length = 0;
  arr.push(...paths);
  try {
    run();
  } finally {
    arr.length = 0;
    arr.push(...before);
  }
}

test("Chinese and Turkish: every built page is live, listings hub included (27 Dec)", () => {
  assert.deepEqual([...ZH_LIVE], [...INTL_PAGES]);
  assert.deepEqual([...TR_LIVE], [...INTL_PAGES]);
  assert.deepEqual(liveLangs("/rent"), ["ar", "zh", "tr"]);
  assert.equal(pathInLang("/rent", "zh"), "/zh/rent");
  assert.equal(pathInLang("/rent", "tr"), "/tr/rent");
  assert.equal(localHref("/rent", "zh"), "/zh/rent");
  assert.equal(localHref("/faqs", "zh"), "/faqs");
  assert.equal(localHref("/rent/maadi", "tr"), "/tr/rent/maadi");
  assert.equal(localHref("/rent/6th-october", "tr"), "/rent/6th-october");
  assert.equal(pathInLang("/listings", "zh"), "/zh/listings");
  // The listings hub and its numbered pages have twins; single listings don't.
  assert.ok(INTL_PAGES.includes("/listings"));
  assert.equal(builtInIntl("/zh/listings"), true);
  assert.equal(builtInIntl("/tr/listings/page/3"), true);
  assert.equal(builtInIntl("/zh/listings/123-office"), false);
  assert.equal(localHref("/listings", "zh"), "/zh/listings");
  assert.equal(localHref("/listings/page/2", "tr"), "/tr/listings/page/2");
  assert.equal(localHref("/listings/123-office", "zh"), "/listings/123-office");
});

test("Chinese and Turkish: once the listings hub is live, single listing pages still have no twin", () => {
  {
    assert.equal(hasTwin("/listings", "zh"), true);
    assert.equal(hasTwin("/listings/page/2", "zh"), true);
    assert.equal(hasTwin("/listings/123-office-for-rent", "zh"), false);
    assert.equal(hasTwin("/listings/123-office-for-rent", "tr"), false);
  }
});

test("every live Chinese/Turkish page pairs all its languages, identical on every twin", () => {
  for (const en of ZH_LIVE) {
    const urls = alternatesFor(en, SITE);
    const langs = urls.map((a) => a.hreflang);
    const want = ["en", ...(AR_LIVE.includes(en) ? ["ar"] : []), "zh-Hans", "tr", "x-default"];
    assert.deepEqual(langs, want, en);
    for (const l of ["ar", "zh", "tr"] as const) {
      if (l === "ar" && !AR_LIVE.includes(en)) continue;
      assert.deepEqual(alternatesFor(pathIn(en, l), SITE), urls, `${l} twin of ${en}`);
    }
  }
});

test("Arabic site unchanged: paths", () => {
  assert.equal(arabicPath("/"), "/ar");
  assert.equal(arabicPath("/rent/new-cairo"), "/ar/rent/new-cairo");
  assert.equal(arabicPath("/ar/rent"), "/ar/rent");
  assert.equal(englishPath("/ar"), "/");
  assert.equal(englishPath("/ar/"), "/");
  assert.equal(englishPath("/ar/rent"), "/rent");
  assert.equal(englishPath("/rent"), "/rent");
  assert.equal(langOfPath("/ar"), "ar");
  assert.equal(langOfPath("/ar/contact"), "ar");
  assert.equal(langOfPath("/arabella"), "en");
  assert.equal(langOfPath("/"), "en");
  assert.equal(twinPath("/rent"), "/ar/rent");
  assert.equal(twinPath("/ar/rent"), "/rent");
  assert.equal(twinPath("/faqs"), null);
  assert.equal(localHref("/rent", "ar"), "/ar/rent");
  assert.equal(localHref("/faqs", "ar"), "/faqs");
  assert.equal(localHref("/rent", "en"), "/rent");
  assert.equal(areaPageHref("new-cairo", "ar"), "/ar/locations/new-cairo");
  assert.equal(areaPageHref("new-cairo", "en"), "/locations/new-cairo");
});

test("Arabic pages not live in Chinese/Turkish have exactly en / ar / x-default", () => {
  for (const en of AR_LIVE.filter((p) => !INTL_PAGES.includes(p))) {
    const enUrl = `${SITE}${en}`;
    const expected = [
      { hreflang: "en", url: enUrl },
      { hreflang: "ar", url: `${SITE}${en === "/" ? "/ar" : `/ar${en}`}` },
      { hreflang: "x-default", url: enUrl },
    ];
    assert.deepEqual(alternatesFor(en, SITE), expected, en);
    // Identical on the Arabic twin.
    assert.deepEqual(alternatesFor(arabicPath(en), SITE), expected, `ar twin of ${en}`);
  }
});

test("Arabic site unchanged: listing and project pages pair, others do not", () => {
  assert.equal(hasArabicTwin("/listings/123-office-new-cairo"), true);
  assert.equal(hasArabicTwin("/listings/page/3"), true);
  assert.equal(hasArabicTwin("/projects/mivida-business-park"), true);
  assert.equal(hasArabicTwin("/faqs"), false);
  assert.equal(hasArabicTwin("/rent?x=1"), true);
  assert.equal(hasArabicTwin("/rent/"), true);
  assert.deepEqual(alternatesFor("/faqs", SITE), []);
  // Listings are not live in Chinese or Turkish.
  assert.equal(hasTwin("/listings/123-office-new-cairo", "zh"), false);
  assert.equal(hasTwin("/projects/mivida-business-park", "tr"), false);
});

test("Chinese and Turkish paths", () => {
  assert.equal(pathIn("/", "zh"), "/zh");
  assert.equal(pathIn("/rent", "zh"), "/zh/rent");
  assert.equal(pathIn("/", "tr"), "/tr");
  assert.equal(pathIn("/contact", "tr"), "/tr/contact");
  assert.equal(pathIn("/ar/rent", "tr"), "/tr/rent");
  assert.equal(pathIn("/zh/rent", "en"), "/rent");
  assert.equal(englishPath("/zh"), "/");
  assert.equal(englishPath("/tr/"), "/");
  assert.equal(englishPath("/zh/rent/new-cairo"), "/rent/new-cairo");
  assert.equal(langOfPath("/zh"), "zh");
  assert.equal(langOfPath("/zh/rent"), "zh");
  assert.equal(langOfPath("/tr/rent"), "tr");
  // English paths that merely start with the same letters stay English.
  assert.equal(langOfPath("/track"), "en");
  assert.equal(langOfPath("/zhongshan"), "en");
  assert.equal(englishPath("/track"), "/track");
});

test("language codes", () => {
  assert.equal(LANG_INFO.zh.hreflang, "zh-Hans");
  assert.equal(LANG_INFO.zh.htmlLang, "zh-Hans");
  assert.equal(LANG_INFO.zh.dir, "ltr");
  assert.equal(LANG_INFO.tr.hreflang, "tr");
  assert.equal(LANG_INFO.tr.dir, "ltr");
  assert.equal(LANG_INFO.ar.dir, "rtl");
  assert.equal(textLang("zh"), "en");
  assert.equal(textLang("tr"), "en");
  assert.equal(textLang("ar"), "ar");
});

test("a page live in all four languages lists all of them, the same on every twin", () => {
  withLive(ZH_LIVE, ["/rent"], () =>
    withLive(TR_LIVE, ["/rent"], () => {
      const expected = [
        { hreflang: "en", url: `${SITE}/rent` },
        { hreflang: "ar", url: `${SITE}/ar/rent` },
        { hreflang: "zh-Hans", url: `${SITE}/zh/rent` },
        { hreflang: "tr", url: `${SITE}/tr/rent` },
        { hreflang: "x-default", url: `${SITE}/rent` },
      ];
      for (const p of ["/rent", "/ar/rent", "/zh/rent", "/tr/rent"]) assert.deepEqual(alternatesFor(p, SITE), expected, p);
      assert.equal(localHref("/rent", "zh"), "/zh/rent");
      assert.equal(pathInLang("/ar/rent", "tr"), "/tr/rent");
      // A page not switched on in Chinese keeps its English/Arabic pair only.
      assert.deepEqual(alternatesFor("/buy", SITE).map((a) => a.hreflang), ["en", "ar", "x-default"]);
      assert.equal(localHref("/buy", "zh"), "/buy");
    }),
  );
});

test("a page live in three languages lists three plus x-default", () => {
  withLive(ZH_LIVE, [], () =>
    withLive(TR_LIVE, ["/contact"], () => {
      assert.deepEqual(
        alternatesFor("/tr/contact", SITE).map((a) => `${a.hreflang} ${a.url}`),
        [`en ${SITE}/contact`, `ar ${SITE}/ar/contact`, `tr ${SITE}/tr/contact`, `x-default ${SITE}/contact`],
      );
    }),
  );
});

test("a page live in Chinese only (no Arabic twin) pairs en + zh-Hans", () => {
  withLive(ZH_LIVE, ["/faqs"], () => {
    const p = "/faqs";
    assert.deepEqual(
      alternatesFor(p, SITE).map((a) => a.hreflang),
      ["en", "zh-Hans", "x-default"],
    );
    assert.equal(hasArabicTwin(p), false);
    assert.equal(twinPath(p), null);
  });
});

test("home page keeps its trailing slash in every language set", () => {
  assert.deepEqual(
    alternatesFor("/zh", SITE).map((a) => a.url),
    [`${SITE}/`, `${SITE}/ar`, `${SITE}/zh`, `${SITE}/tr`, `${SITE}/`],
  );
});

const SHELL = `<!DOCTYPE html>
<html lang="en">
<head>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Figtree&display=swap" rel="stylesheet">
<title>x</title>
<meta name="description" content="x" />
<meta property="og:locale" content="en_EG" />
<link rel="canonical" href="https://places-egy.com/" />
</head><body><div id="root"></div></body></html>`;
const META = { title: "T | PLACES", description: "D.", url: `${SITE}/x` };

test("server head: Arabic output is what it was", () => {
  const html = injectMeta(SHELL, META, { lang: "ar" });
  assert.match(html, /<html lang="ar" dir="rtl" translate="no">/);
  assert.match(html, /<meta property="og:locale" content="ar_EG" \/>/);
  assert.match(html, /fonts\.googleapis\.com/);
});

test("server head: Chinese and Turkish language tags", () => {
  const zh = injectMeta(SHELL, META, { lang: "zh" });
  assert.match(zh, /<html lang="zh-Hans" translate="no">/);
  assert.match(zh, /content="zh_CN"/);
  assert.doesNotMatch(zh, /fonts\.(googleapis|gstatic)\.com/);
  const tr = injectMeta(SHELL, META, { lang: "tr" });
  assert.match(tr, /<html lang="tr" translate="no">/);
  assert.match(tr, /content="tr_TR"/);
  assert.match(tr, /fonts\.googleapis\.com/);
  const en = injectMeta(SHELL, META, {});
  assert.match(en, /<html lang="en">/);
  assert.match(en, /content="en_EG"/);
});

test("Google Fonts removal leaves the rest of the head alone", () => {
  const out = withoutGoogleFonts(SHELL);
  assert.doesNotMatch(out, /fonts\./);
  assert.match(out, /<title>x<\/title>/);
  assert.match(out, /rel="canonical"/);
});
