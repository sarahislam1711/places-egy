// Links inside WordPress post bodies sometimes point at the CMS host
// (cms.places-egy.com), which is blocked to crawlers and is not the site.
// Rewrite post links to the site's own blog paths; leave uploads (images,
// PDFs) and admin links alone. Shared by the server render and the page.
// Keep free of "@/" imports: the server imports this file directly.

const CMS_LINK = /href=(["'])https?:\/\/cms\.places-egy\.com\/((?:ar\/)?)([^"'?#]*?)\/?([?#][^"']*)?\1/gi;

export function cmsLinksToSite(html: string): string {
  return html.replace(CMS_LINK, (whole, q: string, ar: string, path: string, rest: string | undefined) => {
    // Uploads, admin, feeds and API stay on the CMS.
    if (/^(wp-|feed|xmlrpc|category\/|tag\/|author\/)/i.test(path)) return whole;
    if (!path) return `href=${q}${ar ? "/ar/blog" : "/blog"}${q}`;
    // A post URL is one path segment: /{slug}/ or /ar/{slug}/.
    if (path.includes("/")) return whole;
    return `href=${q}${ar ? "/ar/blog/" : "/blog/"}${path}${rest ?? ""}${q}`;
  });
}
