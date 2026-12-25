import type { Plugin } from "vite";

/**
 * Pages are separate chunks, so a browser used to discover a page's script only
 * after the main script had downloaded and run: two trips in a row on a phone.
 * This puts a tiny script in <head> that starts the page's chunks at the same
 * time as the main one, on the pages listed here. Patterns are tested against
 * the path without its language prefix and trailing slash; first match wins.
 */
const PAGES: [pattern: RegExp, module: string][] = [
  [/^$/, "/pages/home.tsx"],
  [/^\/listings(\/page\/\d+)?$/, "/pages/listings.tsx"],
  [/^\/rent\/(small|furnished)-offices$/, "/pages/type-landing.tsx"],
  [/^\/(rent|buy|income-property)$/, "/pages/deal-hub.tsx"],
  [/^\/(rent|buy|income-property)\/[^/]+$/, "/pages/landing.tsx"],
  [/^\/locations\/[^/]+$/, "/pages/locations/detail.tsx"],
];

export function routePreloadPlugin(): Plugin {
  return {
    name: "vite-plugin-route-preload",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(_html, { bundle, chunk: entry }) {
        if (!bundle || !entry) return;
        const chunks = Object.values(bundle).filter((c) => c.type === "chunk");
        const staticFiles = (file: string, seen = new Set<string>()): Set<string> => {
          if (seen.has(file)) return seen;
          seen.add(file);
          chunks.find((c) => c.fileName === file)?.imports.forEach((f) => staticFiles(f, seen));
          return seen;
        };
        const already = staticFiles(entry.fileName);
        const table = PAGES.map(([pattern, module]) => {
          const page = chunks.find((c) => c.facadeModuleId?.endsWith(`/client/src${module}`));
          if (!page) throw new Error(`[route-preload] no chunk for ${module}`);
          const files = [...staticFiles(page.fileName)].filter((f) => !already.has(f)).map((f) => `"/${f}"`);
          return `[${pattern},[${files.join()}]]`;
        });
        const children =
          `(function(){var p=location.pathname.replace(/^\\/(ar|zh|tr)(?=\\/|$)/,"").replace(/\\/+$/,""),r=[${table.join()}].find(function(x){return x[0].test(p)});` +
          `r&&r[1].forEach(function(f){var l=document.createElement("link");l.rel="modulepreload";l.crossOrigin="";l.href=f;document.head.appendChild(l)})})()`;
        return [{ tag: "script", children, injectTo: "head" }];
      },
    },
  };
}
