// Blog images live on the WordPress host (cms.places-egy.com/wp-content/uploads/…),
// but cms.places-egy.com/robots.txt is "Disallow: /" on purpose (keeps the
// old WordPress copies out of Google). That also stopped Google from fetching
// every blog image: featured images, og:image, Article schema images and the
// pictures inside posts.
//
// Fix: serve those files from places-egy.com/wp-img/<path> (this proxy) and
// rewrite every uploads URL the site hands out (server-rendered blog pages and
// the /api/blog/* JSON the browser uses) to that address.
import type { Express, Request, Response } from "express";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";
import sharp from "sharp";

const CMS_UPLOADS = "https://cms.places-egy.com/wp-content/uploads/";
const SITE_UPLOADS = "https://places-egy.com/wp-img/";
// http or https, with or without "www.", as WordPress may emit either.
const UPLOADS_RE = /https?:\/\/(?:www\.)?cms\.places-egy\.com\/wp-content\/uploads\//g;

const IMAGE_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
  svg: "image/svg+xml",
};

// Photos uploaded to WordPress are often far bigger than any screen needs (a
// 1.8 MB PNG featured image, 2 Dec). Raster images over SHRINK_OVER bytes are
// resized to at most MAX_WIDTH px wide: opaque ones re-encoded as JPEG, ones
// with transparency kept as (palette) PNG. Anything that fails, or comes out
// no smaller, is sent as the original bytes. Cloudflare caches the result.
const SHRINK_TYPES = new Set(["jpg", "jpeg", "png", "webp"]);
const SHRINK_OVER = 250 * 1024;
const MAX_WIDTH = 1600;
const MAX_SOURCE_BYTES = 20 * 1024 * 1024;
// Small in-process cache so repeat requests (before Cloudflare has a copy)
// don't resize the same file again. ~40 entries of ≤300 KB each.
const shrunk = new Map<string, { body: Buffer; type: string }>();
const SHRUNK_MAX = 40;

async function shrinkImage(input: Buffer): Promise<{ body: Buffer; type: string } | null> {
  try {
    const img = sharp(input, { failOn: "none" }).rotate();
    // Many PNGs carry an alpha channel without using it: only real
    // transparency keeps the PNG format.
    const { isOpaque } = await sharp(input, { failOn: "none" }).stats();
    const resized = img.resize({ width: MAX_WIDTH, withoutEnlargement: true });
    const out = !isOpaque
      ? { body: await resized.png({ palette: true, quality: 85, compressionLevel: 9 }).toBuffer(), type: "image/png" }
      : { body: await resized.jpeg({ quality: 80, mozjpeg: true }).toBuffer(), type: "image/jpeg" };
    return out.body.length < input.length ? out : null;
  } catch (err) {
    console.warn("[wp-img] resize failed:", (err as Error)?.message ?? err);
    return null;
  }
}

// ---- Sized copies (22 Dec image audit) --------------------------------------
// /wp-img/<path>?w=<width>&fmt=webp|jpg returns a copy at that width (never
// wider than the original), WebP or JPEG. ?w=1200&h=630&fmt=jpg is the share
// card, cropped to fill 1200×630. Widths are rounded up to a fixed set, so
// odd values can't fill the cache with near-identical copies. The page lists
// these copies in srcset (client/src/lib/blog-images.ts).
const VARIANT_WIDTHS = [320, 480, 640, 768, 1024, 1200, 1600];
const OG_SIZE = { w: 1200, h: 630 };
type Variant = { w: number; h: number | null; fmt: "webp" | "jpg" };

export function parseVariant(query: Request["query"]): Variant | null {
  const one = (v: unknown) => (Array.isArray(v) ? v[0] : v);
  const wRaw = Number(one(query.w));
  const fmtRaw = String(one(query.fmt) ?? "").toLowerCase();
  if (!Number.isFinite(wRaw) || wRaw <= 0) return null;
  const fmt = fmtRaw === "jpg" || fmtRaw === "jpeg" ? "jpg" : "webp";
  const w = VARIANT_WIDTHS.find((x) => x >= wRaw) ?? VARIANT_WIDTHS[VARIANT_WIDTHS.length - 1];
  // Only one cropped size exists: the share card.
  const h = Number(one(query.h)) === OG_SIZE.h && w === OG_SIZE.w ? OG_SIZE.h : null;
  return { w, h, fmt };
}

// Originals kept briefly so the 6 widths of one image download it once.
const sources = new Map<string, Buffer>();
const SOURCES_MAX = 6;
const variants = new Map<string, { body: Buffer; type: string }>();
const VARIANTS_MAX = 150; // ~150 × ≤120 KB
// At most 2 resizes at a time: a 2064 px PNG takes ~0.3 s of CPU.
let resizing = 0;
const waiting: Array<() => void> = [];
async function withResizeSlot<T>(fn: () => Promise<T>): Promise<T> {
  if (resizing >= 2) await new Promise<void>((r) => waiting.push(r));
  resizing++;
  try {
    return await fn();
  } finally {
    resizing--;
    waiting.shift()?.();
  }
}

function remember<V>(map: Map<string, V>, max: number, key: string, value: V): void {
  if (map.size >= max) map.delete(map.keys().next().value as string);
  map.set(key, value);
}

async function fetchOriginal(path: string): Promise<Buffer | null> {
  const hit = sources.get(path);
  if (hit) return hit;
  const res = await fetch(CMS_UPLOADS + path.split("/").map(encodeURIComponent).join("/"), {
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) return null;
  const length = Number(res.headers.get("content-length") ?? "0");
  if (length > MAX_SOURCE_BYTES) return null;
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > MAX_SOURCE_BYTES) return null;
  remember(sources, SOURCES_MAX, path, buf);
  return buf;
}

export async function makeVariant(input: Buffer, v: Variant): Promise<{ body: Buffer; type: string }> {
  return withResizeSlot(async () => {
    let img = sharp(input, { failOn: "none" }).rotate();
    img = v.h
      ? img.resize({ width: v.w, height: v.h, fit: "cover", position: "centre" })
      : img.resize({ width: v.w, withoutEnlargement: true });
    if (v.fmt === "jpg") {
      // JPEG has no transparency: put see-through parts on the page beige.
      img = img.flatten({ background: "#F8F5F1" });
      return { body: await img.jpeg({ quality: 78, mozjpeg: true }).toBuffer(), type: "image/jpeg" };
    }
    return { body: await img.webp({ quality: 74, effort: 4 }).toBuffer(), type: "image/webp" };
  });
}

/** Serves a sized copy. Returns false when it couldn't (caller sends the original). */
async function sendVariant(res: Response, path: string, ext: string, v: Variant): Promise<boolean> {
  const key = `${path}|${v.w}|${v.h ?? ""}|${v.fmt}`;
  const hit = variants.get(key);
  if (hit) {
    sendImage(res, hit.body, hit.type, ext);
    return true;
  }
  try {
    const original = await fetchOriginal(path);
    if (!original) return false;
    const out = await makeVariant(original, v);
    remember(variants, VARIANTS_MAX, key, out);
    if (res.writableEnded || res.destroyed) return true;
    sendImage(res, out.body, out.type, ext);
    return true;
  } catch (err) {
    console.warn("[wp-img] variant failed:", (err as Error)?.message ?? err);
    return false;
  }
}

function sendImage(res: Response, body: Buffer, type: string, ext: string): void {
  res.setHeader("Content-Type", type);
  res.setHeader("Content-Length", String(body.length));
  res.setHeader("Cache-Control", "public, max-age=2592000");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (ext === "svg") res.setHeader("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'");
  res.end(body);
}

/** Points every WordPress uploads URL in a string at places-egy.com/wp-img/. */
export function siteImageUrls(text: string): string {
  return text.replace(UPLOADS_RE, SITE_UPLOADS);
}

/** Same, for a single URL that may be null. */
export function siteImageUrl(url: string | null | undefined): string | null {
  return url ? siteImageUrls(url) : null;
}

/** Same, for any JSON value (WordPress API responses). */
export function siteImageUrlsInJson<T>(data: T): T {
  const json = JSON.stringify(data);
  if (!json || !json.includes("cms.places-egy.com/wp-content/uploads/")) return data;
  return JSON.parse(siteImageUrls(json)) as T;
}

export function registerWpImageRoute(app: Express): void {
  // GET /wp-img/2026/10/photo.png → cms.places-egy.com/wp-content/uploads/2026/10/photo.png
  app.get("/wp-img/{*path}", async (req: Request, res: Response) => {
    const raw = req.params.path as unknown;
    const path = Array.isArray(raw) ? raw.join("/") : String(raw ?? "");
    // Only plain upload paths: no traversal, no control characters, no query tricks.
    if (!path || path.includes("..") || /[\x00-\x1f\\?#]/.test(path)) {
      return res.status(400).send("Bad path");
    }
    const ext = path.split(".").pop()?.toLowerCase() ?? "";
    const type = IMAGE_TYPES[ext];
    if (!type) return res.status(400).send("Unsupported extension");

    // Sized copy requested (?w=…): photos only, never SVG or GIF.
    const variant = SHRINK_TYPES.has(ext) ? parseVariant(req.query) : null;
    if (variant && (await sendVariant(res, path, ext, variant))) return;

    const cached = shrunk.get(path);
    if (cached) return sendImage(res, cached.body, cached.type, ext);

    // Time limit applies to WordPress answering, not to the download: some
    // featured images are ~2 MB PNGs, so the body is streamed through as it
    // arrives instead of being buffered.
    const controller = new AbortController();
    const headerTimer = setTimeout(() => controller.abort(), 15_000);
    // Visitor went away: stop downloading from WordPress too.
    res.on("close", () => controller.abort());
    try {
      const upstream = await fetch(CMS_UPLOADS + path.split("/").map(encodeURIComponent).join("/"), {
        signal: controller.signal,
      });
      clearTimeout(headerTimer);
      if (!upstream.ok || !upstream.body) {
        return res.status(upstream.status === 404 ? 404 : 502).send("Image not available");
      }

      // Big photos: download whole, resize, send the smaller copy.
      const length0 = Number(upstream.headers.get("content-length") ?? "0");
      if (SHRINK_TYPES.has(ext) && (length0 === 0 || (length0 > SHRINK_OVER && length0 <= MAX_SOURCE_BYTES))) {
        const original = Buffer.from(await upstream.arrayBuffer());
        if (original.length > SHRINK_OVER && original.length <= MAX_SOURCE_BYTES) {
          const small = await shrinkImage(original);
          if (small) {
            if (shrunk.size >= SHRUNK_MAX) shrunk.delete(shrunk.keys().next().value as string);
            shrunk.set(path, small);
            return sendImage(res, small.body, small.type, ext);
          }
        }
        return sendImage(res, original, type, ext);
      }
      res.setHeader("Content-Type", type);
      const length = upstream.headers.get("content-length");
      if (length) res.setHeader("Content-Length", length);
      // WordPress never reuses an upload's file name, so long caching is safe;
      // 30 days rather than a year in case a file is ever replaced in place.
      res.setHeader("Cache-Control", "public, max-age=2592000");
      res.setHeader("X-Content-Type-Options", "nosniff");
      if (ext === "svg") res.setHeader("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'");
      await pipeline(Readable.fromWeb(upstream.body as unknown as NodeReadableStream<Uint8Array>), res);
    } catch (err) {
      clearTimeout(headerTimer);
      if (controller.signal.aborted && res.writableEnded) return;
      console.warn("[wp-img] fetch failed:", (err as Error)?.message ?? err);
      if (!res.headersSent) return res.status(502).send("Bad gateway");
      res.destroy();
    }
  });
}
