// <head> and schema for Chinese (/zh) and Turkish (/tr) pages, shared by the
// request-time render (render-intl.ts) and the build (script/prerender.ts).
// Light on purpose: no data access, so the build can import it.

import { alternatesFor, hasTwin, pathIn, type Alternate } from "../../client/src/lib/i18n";
import type { IntlLang } from "../../client/src/lib/intl";
import { breadcrumbSchema } from "../../client/src/lib/schema";
import { injectJsonLd, injectMeta, intlSkipNav } from "./html";

const SITE = "https://places-egy.com";

export const INLANGUAGE: Record<IntlLang, string> = { zh: "zh-Hans", tr: "tr" };

/** Head + schema shared by every Chinese/Turkish page. */
export function intlHeadOn(
  base: string,
  lang: IntlLang,
  enPath: string,
  meta: { title: string; description: string; image?: string },
  crumbs: Array<{ name: string; path: string }>,
): string {
  const path = pathIn(enPath, lang);
  const url = `${SITE}${path}`;
  const live = hasTwin(enPath, lang);
  const alternates: Alternate[] = live ? alternatesFor(enPath, SITE) : [];
  let html = injectMeta(
    base,
    { title: meta.title, description: meta.description, url, ...(meta.image ? { image: meta.image } : {}), ...(live ? {} : { robots: "noindex, follow" }) },
    { lang, alternates },
  );
  html = intlSkipNav(html, lang);
  html = injectJsonLd(html, {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: meta.title.replace(/\s*\|\s*PLACES$/, ""),
    description: meta.description,
    inLanguage: INLANGUAGE[lang],
    isPartOf: { "@id": `${SITE}/#website` },
    about: { "@id": `${SITE}/#organization` },
    publisher: { "@id": `${SITE}/#organization` },
  });
  if (crumbs.length > 1) html = injectJsonLd(html, breadcrumbSchema(crumbs.map((c) => ({ name: c.name, url: `${SITE}${c.path}` }))));
  return html;
}

