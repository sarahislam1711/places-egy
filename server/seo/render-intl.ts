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
import { getInventory, type SeoListing } from "./data";
import { emphasis, shell } from "./render";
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
