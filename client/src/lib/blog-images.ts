// Blog images at the size they are shown (22 Dec 2026 image audit,
// seo-plans/15-blog-images-audit-2026-12-22.md).
//
// WordPress featured images are 1–1.9 MB PNGs. The /wp-img proxy
// (server/wp-images.ts) makes a WebP copy at a fixed set of widths when the
// address carries ?w=<width>&fmt=webp, and Cloudflare keeps each copy. The
// page lists those copies in srcset so a phone gets a ~10 KB thumbnail and a
// sharp screen gets a sharp hero, instead of a 66–122 KB PNG for a 128 px box.
//
// Shared by the page and the server-rendered HTML (server/seo/blog.ts), so it
// must not import anything with "@/" paths.

/** Widths the proxy makes. Anything else is rounded up to the next one. */
export const BLOG_IMG_WIDTHS = [320, 480, 640, 768, 1024, 1200, 1600] as const;
export type BlogImgFormat = "webp" | "jpg";

/**
 * Version tag on every sized-copy address. Bump it if Cloudflare ever holds
 * wrong copies: 22 Dec, some ?w= addresses had been cached as the old full
 * JPEG (requested once before the proxy understood ?w=).
 */
const V = "2";

/** Share-card copy (Facebook, LinkedIn, WhatsApp, X): 1200×630 JPEG. */
export const OG_IMG = { width: 1200, height: 630 } as const;

/** True for images the proxy can resize (blog uploads served from /wp-img/). */
export function isProxiedBlogImage(url: string | null | undefined): url is string {
  return !!url && /\/wp-img\/[^?#]+\.(?:png|jpe?g|webp)$/i.test(url);
}

/** The proxy address for one width. Other images are returned unchanged. */
export function blogImgVariant(url: string, width: number, format: BlogImgFormat = "webp"): string {
  if (!isProxiedBlogImage(url)) return url;
  return `${url}?w=${width}&fmt=${format}&v=${V}`;
}

/** The share-card address: cropped to 1200×630, JPEG (some apps still skip WebP). */
export function blogOgImage(url: string | null | undefined): string | null {
  if (!url) return null;
  if (!isProxiedBlogImage(url)) return url;
  return `${url}?w=${OG_IMG.width}&h=${OG_IMG.height}&fmt=jpg&v=${V}`;
}

/**
 * srcset with every proxy width up to the original's width (no upscaled
 * copies). `naturalWidth` unknown: all widths up to 1600.
 */
export function blogImgSrcSet(url: string, naturalWidth?: number): string | undefined {
  if (!isProxiedBlogImage(url)) return undefined;
  const max = naturalWidth && naturalWidth > 0 ? naturalWidth : 1600;
  const widths: number[] = BLOG_IMG_WIDTHS.filter((w) => w <= max);
  if (widths.length === 0) widths.push(BLOG_IMG_WIDTHS[0]);
  return widths.map((w) => `${blogImgVariant(url, w)} ${w}w`).join(", ");
}

/**
 * `sizes` for each place a blog image appears. Containers: max-w-6xl with
 * px-6 / md:px-10 (content 1072 px at most).
 */
export const BLOG_IMG_SIZES = {
  /** Top image of a post, full container width. */
  postHero: "(min-width: 1152px) 1072px, (min-width: 768px) calc(100vw - 80px), calc(100vw - 48px)",
  /** Newest post on the blog page (left column of 1.3fr / 1fr at lg). */
  featured: "(min-width: 1152px) 606px, (min-width: 1024px) 53vw, (min-width: 768px) calc(100vw - 80px), calc(100vw - 48px)",
  /** Card in a 1 / 2 / 3 column grid. */
  card: "(min-width: 1152px) 344px, (min-width: 1024px) 31vw, (min-width: 768px) calc(50vw - 50px), (min-width: 640px) calc(50vw - 34px), calc(100vw - 48px)",
  /** Small photo in a "Latest" row (w-32, sm:w-44). */
  row: "(min-width: 640px) 176px, 128px",
} as const;

/** The plain `src` to pair with srcset (browsers without srcset, crawlers). */
export function blogImgSrc(url: string, width = 768): string {
  return blogImgVariant(url, width);
}

/**
 * Alt text for a post's featured image. One WordPress image is often shared by
 * an English post and its Arabic twin, and WordPress keeps one alt text per
 * image, so on an Arabic page an alt with no Arabic letters gives way to the
 * post's Arabic title.
 */
export function blogImageAlt(alt: string | null | undefined, fallback: string, lang: "en" | "ar"): string {
  const a = (alt ?? "").trim();
  if (!a) return fallback;
  if (lang === "ar" && !/[\u0600-\u06FF]/.test(a)) return fallback;
  return a;
}
