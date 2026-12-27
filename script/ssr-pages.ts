// Renders static React pages (guides, services, hubs, legal) to HTML at build
// time, so crawlers that don't run JavaScript (AI bots, Google's first pass)
// get the page's real content instead of only a title and one sentence.
// Same approach as ssr-developers.ts: the text comes from the page components
// themselves, so it can't drift from what visitors see. Sections that load
// data in the browser (listings, projects) render their empty state here.
import { build as esbuild } from "esbuild";
import { rm } from "fs/promises";
import { existsSync, readdirSync } from "fs";
import path from "path";
import { pathToFileURL } from "url";
import { clean } from "./ssr-developers";

const OUT = path.resolve("dist/ssr-pages.mjs");

/** Route → page module (under client/src/pages), for pages with no server render of their own. */
export const STATIC_PAGE_COMPONENTS: Record<string, string> = {
  "/guides": "guides/index",
  "/guides/office-rental-prices-cairo-2026": "guides/office-rental-prices-cairo-2026",
  "/guides/how-to-rent-office-cairo": "guides/how-to-rent-office-cairo",
  "/guides/buy-vs-rent-office-cairo": "guides/buy-vs-rent-office-cairo",
  "/guides/office-size-guide": "guides/office-size-guide",
  "/guides/office-fit-out-costs-cairo": "guides/office-fit-out-costs-cairo",
  "/guides/how-to-choose-office-broker-egypt": "guides/how-to-choose-office-broker-egypt",
  "/guides/foreign-company-office-egypt": "guides/foreign-company-office-egypt",
  // Free tools (24 Dec), both languages.
  "/tools": "tools/index",
  "/tools/office-space-calculator": "tools/office-space-calculator",
  "/tools/salary-calculator": "tools/salary-calculator",
  "/tools/property-sale-tax-calculator": "tools/property-sale-tax-calculator",
  "/tools/lease-cost-calculator": "tools/lease-cost-calculator",
  "/tools/office-fit-out-cost-calculator": "tools/office-fit-out-cost-calculator",
  "/tools/mortgage-calculator": "tools/mortgage-calculator",
  "/tools/buy-or-rent-calculator": "tools/buy-or-rent-calculator",
  "/tools/rental-yield-calculator": "tools/rental-yield-calculator",
  "/tools/feddan-qirat-converter": "tools/feddan-qirat-converter",
  "/ar/tools": "tools/index",
  "/ar/tools/office-space-calculator": "tools/office-space-calculator",
  "/ar/tools/salary-calculator": "tools/salary-calculator",
  "/ar/tools/property-sale-tax-calculator": "tools/property-sale-tax-calculator",
  "/ar/tools/lease-cost-calculator": "tools/lease-cost-calculator",
  "/ar/tools/office-fit-out-cost-calculator": "tools/office-fit-out-cost-calculator",
  "/ar/tools/mortgage-calculator": "tools/mortgage-calculator",
  "/ar/tools/buy-or-rent-calculator": "tools/buy-or-rent-calculator",
  "/ar/tools/rental-yield-calculator": "tools/rental-yield-calculator",
  "/ar/tools/feddan-qirat-converter": "tools/feddan-qirat-converter",
  "/services": "services",
  "/services/tenant-representation": "services/tenant-representation",
  "/services/primary-property": "services/primary-property",
  "/services/property-resale": "services/property-resale",
  "/services/investment-consultation": "services/investment-consultation",
  "/services/income-generating-property": "services/income-generating-property",
  "/why-places": "why-places",
  "/admin": "admin",
  "/admin/business-building": "admin/business-building",
  "/admin/business-park": "admin/business-park",
  "/admin/mixed-use": "admin/mixed-use",
  "/developers": "developers",
  "/projects": "projects",
  "/locations": "locations",
  "/glossary": "resources/glossary",
  "/contact": "contact",
  "/resources/market-report": "resources/market-report",
  // Arabic twins (29 Nov): same components; the route makes them render in Arabic.
  "/ar/services/tenant-representation": "services/tenant-representation",
  "/ar/contact": "contact",
  "/ar/services": "services",
  "/ar/guides": "guides/index",
  "/ar/why-places": "why-places",
  "/ar/locations": "locations",
  "/ar/developers": "developers",
  "/ar/projects": "projects",
  "/ar/admin": "admin/ar/index",
  "/ar/admin/business-park": "admin/ar/business-park",
  "/ar/admin/business-building": "admin/ar/business-building",
  "/ar/admin/mixed-use": "admin/ar/mixed-use",
  "/ar/resources/market-report": "resources/market-report",
  "/ar/privacy-policy": "privacy-policy-ar",
  "/ar/terms-of-service": "terms-of-service-ar",
  "/ar/guides/office-rental-prices-cairo-2026": "guides/ar/office-rental-prices-cairo-2026",
  "/ar/guides/how-to-rent-office-cairo": "guides/ar/how-to-rent-office-cairo",
  "/ar/guides/buy-vs-rent-office-cairo": "guides/ar/buy-vs-rent-office-cairo",
  "/ar/guides/office-size-guide": "guides/ar/office-size-guide",
  "/ar/guides/office-fit-out-costs-cairo": "guides/ar/office-fit-out-costs-cairo",
  "/ar/guides/how-to-choose-office-broker-egypt": "guides/ar/how-to-choose-office-broker-egypt",
  "/ar/guides/foreign-company-office-egypt": "guides/ar/foreign-company-office-egypt",
  "/ar/services/primary-property": "services/primary-property",
  "/ar/services/property-resale": "services/property-resale",
  "/ar/services/investment-consultation": "services/investment-consultation",
  "/ar/services/income-generating-property": "services/income-generating-property",
  // Chinese and Turkish pilot (14 Dec): built in both, indexed once in ZH_LIVE / TR_LIVE.
  "/zh/services/tenant-representation": "services/tenant-representation",
  "/zh/contact": "contact",
  "/zh/guides/how-to-choose-office-broker-egypt": "guides/zh/how-to-choose-office-broker-egypt",
  "/tr/services/tenant-representation": "services/tenant-representation",
  "/tr/contact": "contact",
  "/tr/guides/how-to-choose-office-broker-egypt": "guides/tr/how-to-choose-office-broker-egypt",
  "/zh/guides/office-rental-prices-cairo-2026": "guides/zh/office-rental-prices-cairo-2026",
  "/zh/guides/how-to-rent-office-cairo": "guides/zh/how-to-rent-office-cairo",
  "/zh/why-places": "why-places",
  "/tr/guides/office-rental-prices-cairo-2026": "guides/tr/office-rental-prices-cairo-2026",
  "/tr/guides/how-to-rent-office-cairo": "guides/tr/how-to-rent-office-cairo",
  "/zh/guides/foreign-company-office-egypt": "guides/zh/foreign-company-office-egypt",
  "/tr/guides/foreign-company-office-egypt": "guides/tr/foreign-company-office-egypt",
  "/tr/why-places": "why-places",
  "/zh/services": "services",
  "/tr/services": "services",
  "/privacy-policy": "privacy-policy",
  "/terms-of-service": "terms-of-service",
};

// Arabic developer pages (29 Nov): one file each in pages/developers/ar.
const AR_DEV_DIR = path.resolve("client/src/pages/developers/ar");
for (const f of existsSync(AR_DEV_DIR) ? readdirSync(AR_DEV_DIR) : []) {
  if (f.endsWith(".tsx")) STATIC_PAGE_COMPONENTS[`/ar/developers/${f.slice(0, -4)}`] = `developers/ar/${f.slice(0, -4)}`;
}

/** Smallest body (in words) worth shipping; anything less keeps the meta-only body. */
const MIN_WORDS = 80;

function wordCount(html: string): number {
  const text = html.replace(/<[^>]+>/g, " ");
  // Chinese has no spaces between words: count about two characters as a word.
  const cjk = (text.match(/[\u4e00-\u9fff]/g) ?? []).length;
  return text.split(/\s+/).filter(Boolean).length + Math.round(cjk / 2);
}

export async function renderStaticPageBodies(
  pages: Record<string, string> = STATIC_PAGE_COMPONENTS,
): Promise<Record<string, string>> {
  const routes = Object.keys(pages);
  const entry =
    `import { renderToString } from "react-dom/server";\n` +
    `import { createElement as h } from "react";\n` +
    `import { Router } from "wouter";\n` +
    `import { QueryClient, QueryClientProvider } from "@tanstack/react-query";\n` +
    // Chinese/Turkish text: the browser loads it on demand (lib/intl/load.ts),
    // so register both up front here or /zh and /tr bodies render in English.
    `import "@/lib/intl/all";\n` +
    routes.map((r, i) => `import P${i} from "@/pages/${pages[r]}";`).join("\n") +
    `\nconst pages = { ${routes.map((r, i) => `${JSON.stringify(r)}: P${i}`).join(", ")} };\n` +
    `export function render(route) {\n` +
    `  return renderToString(h(QueryClientProvider, { client: new QueryClient() },\n` +
    `    h(Router, { ssrPath: route }, h(pages[route]))));\n` +
    `}\n`;

  await esbuild({
    stdin: { contents: entry, resolveDir: process.cwd(), loader: "tsx" },
    bundle: true,
    platform: "node",
    format: "esm",
    jsx: "automatic",
    alias: { "@": "./client/src" },
    define: {
      "import.meta.env": JSON.stringify(
        Object.fromEntries(Object.entries(process.env).filter(([k]) => k.startsWith("VITE_"))),
      ),
    },
    packages: "external",
    loader: { ".png": "empty", ".jpg": "empty", ".jpeg": "empty", ".webp": "empty", ".svg": "empty", ".css": "empty", ".pdf": "empty" },
    outfile: OUT,
    logLevel: "warning",
  });

  const out: Record<string, string> = {};
  try {
    const mod = (await import(pathToFileURL(OUT).href)) as { render: (route: string) => string };
    for (const route of routes) {
      try {
        const body = clean(mod.render(route));
        const words = wordCount(body);
        if (words >= MIN_WORDS) out[route] = body;
        else console.warn(`[ssr-pages] ${route} rendered only ${words} words; keeping the meta-only body`);
      } catch (err) {
        console.warn(`[ssr-pages] ${route} failed to render; keeping the meta-only body`, err);
      }
    }
  } finally {
    await rm(OUT, { force: true });
  }
  console.log(`[ssr-pages] rendered ${Object.keys(out).length}/${routes.length} static pages`);
  return out;
}
