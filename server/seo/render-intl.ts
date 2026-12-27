// Chinese (/zh) and Turkish (/tr) pages for crawlers (pilot, 14 Dec): the home
// page, the rent hub and the New Cairo rent page, rendered on request from
// the live listings like their English and Arabic twins. The build-rendered
// pilot pages (tenant representation, broker guide, contact) are in
// script/prerender.ts.
//
// Every page: <html lang> (zh-Hans / tr), og:locale, self-canonical, a WebPage
// node with inLanguage (AI answer engines read it), FAQPage in the language,
// breadcrumb, and the hidden crawler menu in the language. Until the page is in
// ZH_LIVE / TR_LIVE it is noindex and carries no hreflang; once live, hreflang
// lists every live language plus x-default, identical on all twins.

import { builtInIntl, localHref, pathIn } from "../../client/src/lib/i18n";
import {
  INTL,
  guideLabelIntl,
  hubCopyIntl,
  landingCopyIntl,
  listingTitleIntl,
  medianLabel,
  perSqmCellIntl,
  placeName,
  priceGuideCopyIntl,
  totalCellIntl,
  type IntlLang,
} from "../../client/src/lib/intl/all";
import type { PlaceSlug } from "../../client/src/lib/intl/types";
import {
  DEALS,
  LANDING_MIN_UNITS,
  eligibleLandingPages,
  findLanding,
  hubRows,
  landingPath,
  landingProjects,
  landingRows,
  landingStats,
  priceGuide,
  priceGuideHtml,
  type DealSlug,
} from "../../client/src/lib/landing-pages";
import { faqSchema, itemListSchema, placeSchema } from "../../client/src/lib/schema";
import { esc, injectBody, injectJsonLd } from "./html";
import { intlHeadOn } from "./intl-head";
import { getInventory, getListingTranslations, type SeoListing } from "./data";
import { descriptionParagraphs, embedFirstPage, emphasis, PAGE_SIZE, preloadFirstListingPhoto, preloadListingPhoto, shell, similarListings, withPageTitleMeta } from "./render";
import { arabicListingPageTitle } from "../../client/src/lib/listing-detail-ar";
import { wholeSentenceSnippet } from "../../client/src/lib/listing-text";
import { currencyIntl, furnishingIntl, num, rentedLabelIntl, txLabelIntl } from "../../client/src/lib/intl/all";
import { LOCATION_CONTENT } from "../../client/src/lib/location-content";

/** Head + schema for a Chinese/Turkish page, on the server's HTML shell. */
const intlHead = (
  lang: IntlLang,
  enPath: string,
  meta: { title: string; description: string; image?: string },
  crumbs: Array<{ name: string; path: string }>,
) => intlHeadOn(shell(), lang, enPath, meta, crumbs);

/** Whether a request path is a built Chinese/Turkish page. */
export const servesIntl = (lang: IntlLang, enPath: string) => builtInIntl(pathIn(enPath, lang));

function guideHtmlIntl(lang: IntlLang, deal: DealSlug, rows: SeoListing[], place: string): string {
  const g = priceGuide(rows);
  return g
    ? priceGuideHtml(deal, g, priceGuideCopyIntl(lang, deal, place), esc, (r) => guideLabelIntl(lang, r), (n) => perSqmCellIntl(lang, deal, n), (n) => totalCellIntl(lang, n))
    : "";
}

const faqsHtml = (faqs: Array<{ question: string; answer: string }>) =>
  faqs.map((f) => `<h3>${esc(f.question)}</h3><p>${esc(f.answer)}</p>`).join("");

/** /zh, /tr */
export async function renderHomeIntl(lang: IntlLang): Promise<string> {
  const t = INTL[lang];
  const H = t.home;
  const L = (p: string) => localHref(p, lang);
  const inventory = await getInventory();
  let html = intlHead(lang, "/", { title: H.title, description: H.description }, []);
  html = injectJsonLd(html, faqSchema([...H.faqs]));
  const latest = inventory.filter((l) => l.rental_status !== "rented").slice(0, 12);
  const cairo = t.places.cairo;
  const areas = eligibleLandingPages(inventory).filter((p) => p.deal === "rent");
  return injectBody(
    html,
    `<h1>${esc(H.h1.before + H.h1.accent + H.h1.after)}</h1>` +
      `<p>${esc(H.subLong)}</p>` +
      `<p>${esc(t.replyNote)}</p>` +
      `<h2>${esc(H.newUnits)}</h2><ul>` +
      latest.map((l) => `<li><a href="${l.path}">${esc(listingTitleIntl(lang, l))}</a></li>`).join("") +
      `</ul>` +
      `<p><a href="${L("/rent")}">${esc(t.dealPages.heading("rent", cairo))}</a></p>` +
      `<h2>${esc(H.servicesLong)}</h2><ul>` +
      t.services.map((sv) => `<li><a href="${L(sv.href)}">${esc(sv.title)}</a>${lang === "zh" ? "，" : ": "}${esc(sv.desc)}</li>`).join("") +
      `</ul>` +
      `<h2>${esc(H.howTitle)}</h2><ol>` +
      H.steps.map((st) => `<li><strong>${esc(st.title)}</strong> ${esc(st.desc)}</li>`).join("") +
      `</ol>` +
      (areas.length
        ? `<h2>${esc(H.locTitle)}</h2><p>${esc(H.locSub)}</p><ul>` +
          areas.map((p) => `<li><a href="${L(p.path)}">${esc(t.dealPages.heading(p.deal, placeName(lang, p.loc.slug)))}</a></li>`).join("") +
          `</ul>`
        : "") +
      `<h2>${esc(H.faqTitle)}</h2>` +
      faqsHtml([...H.faqs]) +
      `<h2>${esc(H.finalTitle)}</h2><p>${esc(H.finalText)} <a href="${L("/contact")}">${esc(H.finalCta)}</a></p>`,
    lang,
  );
}

/** /zh/rent, /tr/rent (pilot: rent only; buy and income return null → 404). */
export async function renderDealHubIntl(lang: IntlLang, dealSlug: string): Promise<string | null> {
  if (!(dealSlug in DEALS) || !servesIntl(lang, `/${dealSlug}`)) return null;
  const deal = dealSlug as DealSlug;
  const t = INTL[lang];
  const D = t.dealPages;
  const L = (p: string) => localHref(p, lang);
  const inventory = await getInventory();
  const rows = hubRows(inventory, deal);
  if (!rows.length) return null;
  const copy = hubCopyIntl(lang, deal, inventory);
  const path = pathIn(`/${deal}`, lang);
  let html = intlHead(lang, `/${deal}`, { title: copy.title, description: copy.description }, [
    { name: D.home, path: pathIn("/", lang) },
    { name: copy.h1, path },
  ]);
  html = injectJsonLd(html, itemListSchema({ name: copy.h1, url: path, items: rows.slice(0, 48).map((l) => ({ name: listingTitleIntl(lang, l), url: l.path })) }));
  html = injectJsonLd(html, faqSchema(copy.faqs));
  const callout = t.tenantRepCallout.rent;
  return injectBody(
    html,
    `<h1>${esc(copy.h1)}</h1>` +
      copy.intro.map((p) => `<p>${esc(p)}</p>`).join("") +
      (deal === "rent" ? `<aside><h2>${esc(callout.title)}</h2><p>${esc(callout.text)} <a href="${L("/services/tenant-representation")}">${esc(callout.link)}</a></p></aside>` : "") +
      `<h2>${esc(D.byArea(copy.h1))}</h2><ul>` +
      copy.areas
        .map((a) => `<li><a href="${L(a.path)}">${esc(D.heading(deal, a.name))}</a>${a.median ? ` ${esc(medianLabel(lang, deal, a.median))}` : ""}</li>`)
        .join("") +
      `</ul>` +
      `<h2>${esc(copy.listHeading)}</h2><ul>` +
      rows.slice(0, 48).map((l) => `<li><a href="${l.path}">${esc(listingTitleIntl(lang, l))}</a></li>`).join("") +
      `</ul>` +
      guideHtmlIntl(lang, deal, rows, t.places.cairo) +
      `<h2>${esc(D.faqsTitle(copy.h1))}</h2>` +
      faqsHtml(copy.faqs) +
      `<h2>${esc(D.before(deal))}</h2><ul>` +
      D.beforeLinks(deal).map((b) => `<li><a href="${L(b.path)}">${esc(b.label)}</a></li>`).join("") +
      `</ul>` +
      `<p>${esc(t.replyNote)} <a href="${L("/contact")}">${esc(t.ui.contact)}</a></p>`,
    lang,
  );
}

/** /zh/rent/new-cairo, /tr/rent/new-cairo (pilot). Same 404 rule as English. */
export async function renderLandingIntl(lang: IntlLang, dealSlug: string, locSlug: string): Promise<string | null> {
  if (!(dealSlug in DEALS)) return null;
  const deal = dealSlug as DealSlug;
  const loc = findLanding(locSlug);
  if (!loc) return null;
  const enPath = landingPath(deal, loc.slug);
  if (!servesIntl(lang, enPath)) return null;
  const inventory = await getInventory();
  const rows = landingRows(inventory, deal, loc);
  if (rows.length < LANDING_MIN_UNITS) return null;

  const t = INTL[lang];
  const D = t.dealPages;
  const L = (p: string) => localHref(p, lang);
  const copy = landingCopyIntl(lang, deal, loc.slug as PlaceSlug, landingStats(rows, loc.name));
  const path = pathIn(enPath, lang);
  const place = placeName(lang, loc.slug);
  let html = intlHead(lang, enPath, { title: copy.title, description: copy.description }, [
    { name: D.home, path: pathIn("/", lang) },
    { name: D.heading(deal, t.places.cairo), path: pathIn(`/${deal}`, lang) },
    { name: copy.h1, path },
  ]);
  html = injectJsonLd(html, itemListSchema({ name: copy.h1, url: path, items: rows.slice(0, 48).map((l) => ({ name: listingTitleIntl(lang, l), url: l.path })) }));
  html = injectJsonLd(html, faqSchema(copy.faqs));
  const projects = landingProjects(rows, loc.name);
  const callout = t.tenantRepCallout.rent;
  return injectBody(
    html,
    `<h1>${esc(copy.h1)}</h1>` +
      copy.intro.map((p) => `<p>${esc(p)}</p>`).join("") +
      (deal === "rent" ? `<aside><h2>${esc(callout.title)}</h2><p>${esc(callout.text)} <a href="${L("/services/tenant-representation")}">${esc(callout.link)}</a></p></aside>` : "") +
      (projects.length >= 2
        ? `<h2>${esc(D.projects(deal, place))}</h2><ul>` +
          projects.map((p) => `<li>${esc(p.name)} ${esc(p.median ? medianLabel(lang, deal, p.median) : D.unitsAvailable)}</li>`).join("") +
          `</ul>`
        : "") +
      `<h2>${esc(copy.listHeading)}</h2><ul>` +
      rows.slice(0, 48).map((l) => `<li><a href="${l.path}">${esc(listingTitleIntl(lang, l))}</a></li>`).join("") +
      `</ul>` +
      guideHtmlIntl(lang, deal, rows, place) +
      `<h2>${esc(D.faqsTitle(copy.h1))}</h2>` +
      faqsHtml(copy.faqs) +
      `<p><a href="${L(`/${deal}`)}">${esc(D.heading(deal, t.places.cairo))}</a></p>` +
      `<h2>${esc(D.before(deal))}</h2><ul>` +
      D.beforeLinks(deal).map((b) => `<li><a href="${b.path}">${esc(b.label)}</a></li>`).join("") +
      `</ul>` +
      `<p>${esc(t.replyNote)} <a href="${L("/contact")}">${esc(t.ui.contact)}</a></p>`,
    lang,
  );
}

/** /zh/locations/new-cairo, /tr/locations/new-cairo (batch 2). Other areas → null (404). */
export async function renderLocationIntl(lang: IntlLang, slug: string): Promise<string | null> {
  const enPath = `/locations/${slug}`;
  const loc = LOCATION_CONTENT[slug];
  if (!loc || slug !== "new-cairo" || !servesIntl(lang, enPath)) return null;
  const t = INTL[lang];
  const c = t.newCairo;
  const meta = t.pageMeta["/locations/new-cairo"];
  const place = placeName(lang, slug);
  const L = (p: string) => localHref(p, lang);
  const path = pathIn(enPath, lang);
  const inventory = await getInventory();
  const rows = inventory.filter((l) => l.location === loc.displayName && l.rental_status !== "rented");
  let html = intlHead(lang, enPath, { ...meta, image: `https://places-egy.com${loc.heroImage}` }, [
    { name: t.dealPages.home, path: pathIn("/", lang) },
    { name: place, path },
  ]);
  html = injectJsonLd(html, placeSchema({ name: place, description: c.subtitle, url: path }));
  html = injectJsonLd(html, faqSchema(c.faqs));
  const card = (title: string, w: (typeof c)["why"]["operators"]) =>
    `<p><strong>${esc(title)}</strong></p><h3>${esc(w.headline)}</h3><p><strong>${esc(w.stat)}</strong> ${esc(w.statLabel)}</p>` +
    `<ul>${w.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>`;
  const callout = t.tenantRepCallout.rent;
  const deals = eligibleLandingPages(inventory).filter((p) => p.loc.slug === slug);
  return injectBody(
    html,
    `<h1>${esc(c.h1)}</h1><p>${esc(c.subtitle)}</p>` +
      (deals.length ? `<ul>${deals.map((p) => `<li><a href="${L(p.path)}">${esc(t.dealPages.heading(p.deal, place))}</a></li>`).join("")}</ul>` : "") +
      `<h2>${esc(t.location.about(place))}</h2><p>${emphasis(c.about)}</p>` +
      (c.highlights?.length ? `<h3>${esc(t.location.glance)}</h3><ul>${c.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>` : "") +
      (c.projectsContext ? `<h2>${esc(t.location.topProjects(place))}</h2><p>${esc(c.projectsContext)}</p>` : "") +
      (c.developersContext ? `<p>${esc(c.developersContext)}</p>` : "") +
      `<h2>${esc(t.location.why(place))}</h2>` +
      card(t.location.forBusinesses, c.why.operators) +
      card(t.location.forInvestors, c.why.investors) +
      `<aside><h2>${esc(callout.title)}</h2><p>${esc(callout.text)} <a href="${L("/services/tenant-representation")}">${esc(callout.link)}</a></p></aside>` +
      (rows.length
        ? `<h2>${esc(t.location.available(place))}</h2><ul>` +
          rows.slice(0, 48).map((l) => `<li><a href="${l.path}">${esc(listingTitleIntl(lang, l))}</a></li>`).join("") +
          `</ul>`
        : "") +
      `<h2>${esc(t.location.faqTitle(place))}</h2>` +
      faqsHtml(c.faqs) +
      `<h2>${esc(t.location.lookingTitle(place))}</h2><p>${esc(t.location.lookingText)} <a href="${L("/contact")}">${esc(t.location.speak)}</a></p>`,
    lang,
  );
}


// ── Listings hub (27 Dec): /zh/listings, /tr/listings and /page/N ────────────
// Same pages and order as /listings. Noindex until "/listings" is in
// ZH_LIVE/TR_LIVE (intlHeadOn). Unit links go to the language's own page when
// that listing is translated, else to the English page.
export async function renderListingsIndexIntl(lang: IntlLang, page: number, defaultOrder = false): Promise<string | null> {
  if (!servesIntl(lang, "/listings")) return null;
  const inventory = await getInventory();
  const pages = Math.max(1, Math.ceil(inventory.length / PAGE_SIZE));
  if (page < 1 || page > pages) return null;
  const t = INTL[lang];
  const B = t.browse.listings;
  const L = (p: string) => localHref(p, lang);
  const rows = inventory.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const base = pathIn("/listings", lang);
  const enPath = page === 1 ? "/listings" : `/listings/page/${page}`;
  const h1 = page === 1 ? B.h1 : `${B.h1} · ${B.page(page)}`;
  let html = intlHead(lang, enPath, { title: B.metaTitle(page), description: B.metaDescription }, [
    { name: B.breadcrumbHome, path: pathIn("/", lang) },
    { name: B.breadcrumbListings, path: base },
  ]);
  if (defaultOrder) html = preloadFirstListingPhoto(html, rows);
  if (defaultOrder && page === 1) html = embedFirstPage(html, rows);
  const translated = await getListingTranslations(lang);
  const href = (l: SeoListing) => (translated.has(l.id) ? `/${lang}${l.path}` : l.path);
  const pageHref = (n: number) => (n === 1 ? base : `${base}/page/${n}`);
  const nav: string[] = [];
  if (page > 1) nav.push(`<li><a href="${pageHref(page - 1)}" rel="prev">${esc(B.previous)}</a></li>`);
  for (let n = 1; n <= pages; n++) nav.push(n === page ? `<li><span aria-current="page">${n}</span></li>` : `<li><a href="${pageHref(n)}">${n}</a></li>`);
  if (page < pages) nav.push(`<li><a href="${pageHref(page + 1)}" rel="next">${esc(B.next)}</a></li>`);
  return injectBody(
    html,
    `<h1>${esc(h1)}</h1>` +
      `<p>${esc(B.metaDescription)}</p>` +
      `<ul>${rows.map((l) => `<li><a href="${href(l)}"${translated.has(l.id) ? "" : ' hreflang="en"'}>${esc(listingTitleIntl(lang, l))}</a></li>`).join("")}</ul>` +
      (pages > 1 ? `<nav aria-label="${esc(B.pagesAria)}"><ul>${nav.join("")}</ul></nav>` : "") +
      `<h2>${esc(B.byArea)}</h2><ul>` +
      LOCATIONS_FOR_NAV.map((slug) => `<li><a href="${L(`/locations/${slug}`)}">${esc(B.officesIn(placeName(lang, slug)))}</a></li>`).join("") +
      `</ul>`,
    lang,
  );
}
const LOCATIONS_FOR_NAV = Object.keys(LOCATION_CONTENT);

// ── Listing pages (19 Dec): /zh/listings/{id}-{slug}, /tr/listings/{id}-{slug} ──
// Machine-translated title and description (listing_translations). Always
// noindex, no hreflang (intlHeadOn: "/listings" is not in ZH_LIVE/TR_LIVE),
// self-canonical. Links go to the same language only when that listing has
// its text too; otherwise to the English page.

/** The listing's page address in this language, or the English one. */
export async function intlListingHref(lang: IntlLang, l: { id: number; path: string }): Promise<string> {
  return (await getListingTranslations(lang)).has(l.id) ? `/${lang}${l.path}` : l.path;
}

export async function renderListingIntl(lang: IntlLang, l: SeoListing): Promise<string | null> {
  const tr = (await getListingTranslations(lang)).get(l.id);
  if (!tr) return null;
  const t = INTL[lang];
  const D = t.detail;
  const all = await getInventory();
  const title = tr.title.trim();
  const path = `/${lang}${l.path}`;
  const photo = (l.images ?? []).find(Boolean);
  const cur = currencyIntl(lang, l.currency);
  const price = l.price != null && Number(l.price) > 0 ? `${num(lang, Number(l.price))} ${cur}${l.transaction_type === "rent" ? D.perMonth : ""}` : t.listing.priceOnRequest;
  const facts = [placeName(lang, l.location), l.area_sqm ? `${num(lang, l.area_sqm)} m²` : "", price].filter(Boolean).join(lang === "zh" ? "，" : ", ");
  const pageTitle = arabicListingPageTitle(title);
  const description = wholeSentenceSnippet(tr.description) || `${title}${lang === "zh" ? "，" : ", "}${facts}.`;
  let html = intlHead(lang, l.path, { title: pageTitle, description, image: photo }, [
    { name: D.home, path: localHref("/", lang) },
    { name: D.listings, path: localHref("/listings", lang) },
    { name: title, path },
  ]);
  html = withPageTitleMeta(preloadListingPhoto(html, l), pageTitle, path);
  // The translation itself, so the page draws it at once (detail.tsx).
  const initial = JSON.stringify({ listing_id: l.id, lang, title: tr.title, description: tr.description }).replace(/</g, "\\u003c");
  html = html.replace("</head>", `<script type="application/json" id="initial-translation">${initial}</script></head>`);

  const rows: Array<[string, string]> = [
    [t.listing.priceLabel, esc(price)],
    [D.labels.builtUp, l.area_sqm ? `${num(lang, l.area_sqm)} m²` : esc(t.listing.priceOnRequest)],
    [D.labels.location, esc(placeName(lang, l.location))],
    ...(l.project?.trim() ? ([[D.labels.project, `<span lang="en">${esc(l.project.trim())}</span>`]] as Array<[string, string]>) : []),
    ...(furnishingIntl(lang, l.furnishing) ? ([[D.labels.handover, esc(furnishingIntl(lang, l.furnishing))]] as Array<[string, string]>) : []),
    [D.labels.propertyType, esc(D.propertyType(l.property_type ?? "admin"))],
  ];
  const similar = similarListings(l, all);
  const links = await Promise.all(similar.map(async (s) => ({ href: await intlListingHref(lang, s), s })));
  const translated = await getListingTranslations(lang);
  const body =
    `<article><h1>${esc(title)}</h1>` +
    `<p>${esc(txLabelIntl(lang, l.transaction_type))}${l.rental_status === "rented" ? ` · ${esc(rentedLabelIntl(lang, l))}` : ""}</p>` +
    (photo ? `<img src="${esc(photo)}" alt="${esc(title)}" width="1200" height="800">` : "") +
    `<h2>${esc(D.aboutUnit)}</h2>` +
    (descriptionParagraphs(tr.description) || `<p>${esc(description)}</p>`) +
    `<h2>${esc(D.unitDetails)}</h2>` +
    `<dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join("")}</dl>` +
    `</article>` +
    (links.length
      ? `<h2>${esc(D.similarUnits)}</h2><ul>` +
        links.map(({ href, s }) => `<li><a href="${href}">${esc(translated.get(s.id)?.title ?? listingTitleIntl(lang, s))}</a></li>`).join("") +
        `</ul>`
      : "") +
    `<p><a href="${localHref("/contact", lang)}">${esc(D.talkAdvisor)}</a></p>`;
  return injectBody(html, body, lang);
}
