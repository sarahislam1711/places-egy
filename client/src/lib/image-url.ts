import type React from "react";
import { HERO_SRCSETS } from "./hero-images";

// Supabase Storage serves files from /storage/v1/object/public/<bucket>/<path>.
// The image-transformation endpoint lives at /storage/v1/render/image/public/...
// and accepts ?width=&height=&quality=&resize= for edge-resized output.
//
// We rewrite Supabase Storage URLs to use the render endpoint so listing
// thumbnails don't ship the original (often multi-MB phone photo) to every
// card view. Non-Supabase URLs (fallback Unsplash, /public images) are passed
// through unchanged.

const SUPABASE_OBJECT_PATH = "/storage/v1/object/public/";
const SUPABASE_RENDER_PATH = "/storage/v1/render/image/public/";

// Toggle this to `true` once the Supabase project is on the Pro plan (Image
// Transformations are gated behind Pro). On the Free plan the render endpoint
// returns 400/403, which forces an onError → original-URL swap on every image
// and also breaks carousels (the per-element "already fell back" guard sticks
// across src changes when React reuses the same <img> node). Until then we
// just serve the original object URL directly — same outcome, one fewer
// round-trip per image, and carousels work normally.
//
// TURNED BACK ON 2026-09-07 — user upgraded Supabase to Pro plan. Now the
// render endpoint serves optimized WebP/AVIF at exact requested widths,
// dropping 2-5MB phone photos to ~50-200KB per image. Real speed win over
// serving originals. If the render endpoint ever starts returning 4xx
// again, the onError fallback in components will still serve the raw file.
//
// 2026-10-21: switched OFF. Render transforms are billed per distinct source
// image (100/month on Pro; we have ~3.5k photos). Listing photos now get
// pre-sized WebP copies at upload (server/image-variants.ts), served as plain
// objects below. Re-enable only as a fallback if prebuilt variants break.
const IMAGE_TRANSFORMS_ENABLED = false;
const PREBUILT_VARIANTS_ENABLED = true;

export type ImageVariant = "thumb" | "card" | "full";

const VARIANT_PRESETS: Record<ImageVariant, { width: number; quality: number }> = {
  thumb: { width: 200, quality: 70 },
  card: { width: 800, quality: 75 },
  full: { width: 1600, quality: 80 },
};

// Must match IMAGE_VARIANTS suffixes in server/image-variants.ts.
const PREBUILT_SUFFIX: Record<ImageVariant, string> = { thumb: "w200", card: "w800", full: "w1600" };

// Admin uploads are named "<unix-ms>-<6 chars>.<ext>" in listings-images.
const LISTING_UPLOAD = /(\/listings-images\/\d{13}-[a-z0-9]{6})\.[a-z0-9]+$/i;

export function supabaseImage(url: string, variant: ImageVariant = "card"): string {
  if (!url) return url;
  if (PREBUILT_VARIANTS_ENABLED && url.includes(SUPABASE_OBJECT_PATH)) {
    const m = url.match(LISTING_UPLOAD);
    if (m) return url.slice(0, m.index) + `${m[1]}.${PREBUILT_SUFFIX[variant]}.webp`;
  }
  if (!IMAGE_TRANSFORMS_ENABLED) return url;
  const idx = url.indexOf(SUPABASE_OBJECT_PATH);
  if (idx === -1) return url;
  const preset = VARIANT_PRESETS[variant];
  const rendered =
    url.slice(0, idx) +
    SUPABASE_RENDER_PATH +
    url.slice(idx + SUPABASE_OBJECT_PATH.length);
  const sep = rendered.includes("?") ? "&" : "?";
  // format=webp drops ~30-40% size vs JPEG at same quality. Supabase
  // falls back to JPEG for browsers that don't support WebP (basically
  // just IE11, <1% of traffic). Modern browsers get WebP.
  return `${rendered}${sep}width=${preset.width}&quality=${preset.quality}&resize=cover&format=webp`;
}

/**
 * Hero photos (22 Dec): phone-sized WebP copies made by script/hero-variants.ts,
 * so phones stop downloading the 1200px JPEG. Undefined for photos without
 * copies (the <img> then just uses src). The server's preload uses the same
 * srcset and sizes, so the photo is fetched once.
 */
export function heroSrcSet(src: string): string | undefined {
  return HERO_SRCSETS[src];
}
/** Photo across the whole screen width (home hero, location page hero). */
export const FULL_WIDTH_SIZES = "100vw";
/** Home "Prime locations" tiles: one column on phones, two from md inside max-w-7xl (px-10, gap-6). */
export const HOME_TILE_SIZES = "(min-width: 1280px) 588px, (min-width: 768px) calc(50vw - 52px), calc(100vw - 48px)";
/** Home services panel (components/ServicesExplorer): 88% swipe cards on phones, the wider grid column from lg. */
export const SERVICES_PANEL_SIZES = "(min-width: 1280px) 700px, (min-width: 1024px) calc(57vw - 73px), calc(88vw - 42px)";
/** Photo column of the service / area page hero (components/service-page): 470px beside the text from lg, full column width below. */
export const PAGE_HERO_SIZES = "(min-width: 1024px) 470px, (min-width: 768px) calc(100vw - 80px), calc(100vw - 48px)";
/** Wide photo under the page heading, inside max-w-6xl (/why-places). */
export const WIDE_HERO_SIZES = "(min-width: 1152px) 1072px, (min-width: 768px) calc(100vw - 80px), calc(100vw - 48px)";

/** Listing gallery (14 Dec): 800px for phones, 1600px for larger screens. */
export const GALLERY_SIZES = "(min-width: 768px) 1200px, 100vw";
export function gallerySrcSet(url: string): string {
  return `${supabaseImage(url, "card")} 800w, ${supabaseImage(url, "full")} 1600w`;
}

// onError handler for <img> tags using supabaseImage(). If the render endpoint
// returns 4xx (e.g. Supabase project is on Free tier without Image Transforms),
// fall back to the original object URL so the user still sees the image. The
// data-fell-back attribute prevents an infinite loop if the original also
// fails — and is reset when the src prop changes so it doesn't stick across
// carousel slides that reuse the same <img> element.
export function supabaseImageOnError(originalUrl: string) {
  return (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.dataset.fellBackFor === originalUrl) return;
    img.dataset.fellBackFor = originalUrl;
    img.removeAttribute("srcset"); // srcset would win over the fallback src
    img.src = originalUrl;
  };
}

