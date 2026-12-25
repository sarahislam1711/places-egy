// Same unit listed twice (4 Dec, phase 2 of the duplicate guard).
//
// Every upload gets a new file name, so a copied listing never shares photo
// URLs with the original: the team re-uploads the same pictures. To recognise
// them, each photo gets a visual fingerprint (64-bit difference hash: the
// photo shrunk to 9×8 grey pixels, one bit per "is this pixel brighter than
// its right neighbour"). Re-saving, resizing or re-compressing a picture keeps
// the fingerprint within a few bits.
//
// Rule (server, on save): refuse a listing when 2+ of its photos look the same
// as photos of ONE other listing that has the same deal type and the same size
// (within 1 m²) and is not on a different floor, and at least one of those
// photos was just added. Checked on the live data (4 Dec): the team reuses
// building photos across different units of one building (766 pairs of
// different sizes share 2+ photos), so photos alone are not enough; with the
// size and floor rule 219 pairs match, 159 of them at the identical price.
// The same unit for rent and for sale is fine; edits that add no photos are
// never refused. Any error here lets the save through: this must never stop
// the team from working.
import sharp from "sharp";
import { supabaseAdmin } from "./supabase";

/** Bits that may differ for two pictures to count as the same photo. */
export const SAME_PHOTO_MAX_DISTANCE = 4;
/** Photos in common with one other listing before a save is refused. */
export const SAME_UNIT_MIN_PHOTOS = 2;

/**
 * Fingerprint of an uploaded original. It is first turned into exactly the
 * 200px WebP copy the site stores (server/image-variants.ts), so an upload and
 * a stored small copy of the same picture get the same fingerprint.
 */
export async function uploadFingerprint(original: Buffer): Promise<string> {
  const w200 = await sharp(original, { failOn: "none" })
    .rotate()
    .resize({ width: 200, withoutEnlargement: true })
    .webp({ quality: 70 })
    .toBuffer();
  return photoFingerprint(w200);
}

/** Fingerprint of a stored 200px copy (or any picture as it is). */
export async function photoFingerprint(buffer: Buffer): Promise<string> {
  const px = await sharp(buffer, { failOn: "none" })
    .greyscale()
    .resize(9, 8, { fit: "fill" })
    .raw()
    .toBuffer();
  let hex = "";
  for (let row = 0; row < 8; row++) {
    let nibble = 0;
    for (let col = 0; col < 8; col++) {
      const bit = px[row * 9 + col] > px[row * 9 + col + 1] ? 1 : 0;
      nibble = (nibble << 1) | bit;
      if (col % 4 === 3) {
        hex += nibble.toString(16);
        nibble = 0;
      }
    }
  }
  return hex;
}

const BITS = [0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4];
export function hammingDistance(a: string, b: string): number {
  let d = 0;
  for (let i = 0; i < 16; i++) d += BITS[parseInt(a[i], 16) ^ parseInt(b[i], 16)];
  return d;
}

// ---- storage -------------------------------------------------------------

let cache: { at: number; byUrl: Map<string, string> } | null = null;
const TTL_MS = 5 * 60_000;

async function fingerprints(): Promise<Map<string, string>> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.byUrl;
  const byUrl = new Map<string, string>();
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabaseAdmin!
      .from("listing_photo_fingerprints")
      .select("image_url,dhash")
      .range(from, from + 999);
    if (error) throw error;
    for (const r of data ?? []) byUrl.set(r.image_url, r.dhash);
    if (!data || data.length < 1000) break;
  }
  cache = { at: Date.now(), byUrl };
  return byUrl;
}

export async function recordFingerprint(imageUrl: string, dhash: string): Promise<void> {
  if (!supabaseAdmin) return;
  const { error } = await supabaseAdmin.from("listing_photo_fingerprints").upsert({ image_url: imageUrl, dhash });
  if (error) throw error;
  cache?.byUrl.set(imageUrl, dhash);
}

// ---- matching ------------------------------------------------------------

export interface PhotoOwner {
  id: number;
  title: string | null;
  transaction_type: string | null;
  images: string[] | null;
  area_sqm?: number | string | null;
  floor?: number | string | null;
}

/** Floor 0 / empty means "not entered" in the admin. */
const floorOf = (f: unknown) => {
  const n = Number(f);
  return f !== null && f !== undefined && f !== "" && Number.isFinite(n) && n >= 1 ? n : null;
};

export interface SameUnitMatch {
  id: number;
  title: string | null;
  photos: number;
}

/**
 * Other listings that share 2+ photos with this one (same deal type, same size
 * within 1 m², not a different floor), counting
 * only when at least one shared photo is in `addedImages`. Pure, for tests.
 */
export function sameUnitMatches(
  self: { id?: number | null; transaction_type?: string | null; images: string[]; area_sqm?: number | string | null; floor?: number | string | null },
  addedImages: Set<string>,
  others: PhotoOwner[],
  hashOf: (url: string) => string | undefined,
): SameUnitMatch[] {
  const mine = self.images
    .map((url) => ({ url, hash: hashOf(url) }))
    .filter((p): p is { url: string; hash: string } => !!p.hash);
  if (mine.length < SAME_UNIT_MIN_PHOTOS) return [];
  const out: SameUnitMatch[] = [];
  for (const o of others) {
    if (o.id === self.id) continue;
    if ((o.transaction_type ?? "") !== (self.transaction_type ?? "")) continue;
    // Same unit = same size; another unit in the same building may reuse its photos.
    const a1 = Number(self.area_sqm), a2 = Number(o.area_sqm);
    if (!(a1 > 0 && a2 > 0 && Math.abs(a1 - a2) <= 1)) continue;
    const f1 = floorOf(self.floor), f2 = floorOf(o.floor);
    if (f1 !== null && f2 !== null && f1 !== f2) continue;
    const theirs = (o.images ?? []).map(hashOf).filter((h): h is string => !!h);
    if (!theirs.length) continue;
    const shared = mine.filter((p) => theirs.some((h) => hammingDistance(p.hash, h) <= SAME_PHOTO_MAX_DISTANCE));
    if (shared.length >= SAME_UNIT_MIN_PHOTOS && shared.some((p) => addedImages.has(p.url))) {
      out.push({ id: o.id, title: o.title, photos: shared.length });
    }
  }
  return out.sort((a, b) => b.photos - a.photos);
}

/** Listings (other than this one) that have a photo looking like `dhash`. For the upload notice. */
export async function listingsWithPhoto(dhash: string, exceptUrl?: string): Promise<Array<{ id: number; title: string | null }>> {
  try {
    if (!supabaseAdmin) return [];
    const byUrl = await fingerprints();
    const urls = new Set<string>();
    byUrl.forEach((h, url) => {
      if (url !== exceptUrl && hammingDistance(h, dhash) <= SAME_PHOTO_MAX_DISTANCE) urls.add(url);
    });
    if (!urls.size) return [];
    const { data } = await supabaseAdmin
      .from("listings")
      .select("id,title,images")
      .eq("is_test", false)
      .overlaps("images", Array.from(urls));
    return (data ?? []).map((l) => ({ id: l.id, title: l.title }));
  } catch (err) {
    console.warn("[photo-fingerprint] lookup failed:", (err as Error)?.message ?? err);
    return [];
  }
}

/**
 * The save gate. Returns a message to refuse the save with, or null to allow it.
 * Never throws: on any error the save goes through.
 */
export async function copiedPhotosProblem(
  self: { id?: number | null; transaction_type?: string | null; images?: string[] | null; area_sqm?: number | string | null; floor?: number | string | null },
  previousImages: string[] = [],
): Promise<string | null> {
  try {
    if (!supabaseAdmin) return null;
    const images = (self.images ?? []).filter(Boolean);
    const before = new Set(previousImages);
    const added = new Set(images.filter((u) => !before.has(u)));
    if (!added.size) return null;
    const byUrl = await fingerprints();
    const { data: others, error } = await supabaseAdmin
      .from("listings")
      .select("id,title,transaction_type,images,area_sqm,floor")
      .eq("is_test", false);
    if (error) throw error;
    const matches = sameUnitMatches(
      { id: self.id, transaction_type: self.transaction_type, images, area_sqm: self.area_sqm, floor: self.floor },
      added,
      (others ?? []) as PhotoOwner[],
      (u) => byUrl.get(u),
    );
    if (!matches.length) return null;
    const m = matches[0];
    return (
      `Listing not saved. ${m.photos} of these photos are already on listing #${m.id}` +
      `${m.title ? ` (${m.title})` : ""}, which has the same size and deal type, so this looks like the same unit listed twice. ` +
      `Edit listing #${m.id} instead (mark it available again if it was rented). If it really is a different unit, enter its floor (a different floor is accepted) or use its own photos.`
    );
  } catch (err) {
    console.warn("[photo-fingerprint] save check skipped:", (err as Error)?.message ?? err);
    return null;
  }
}
