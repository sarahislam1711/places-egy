import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import {
  hammingDistance,
  photoFingerprint,
  sameUnitMatches,
  uploadFingerprint,
  type PhotoOwner,
} from "../server/photo-fingerprint";

// Fake fingerprints: same photo = same hash; "almost" = 2 bits apart; different = far apart.
const H = {
  a: "0000000000000000",
  aAlmost: "0000000000000003",
  b: "ffffffffffffffff",
  c: "0f0f0f0f0f0f0f0f",
  d: "f0f0f0f0f0f0f0f0",
};
const hashes: Record<string, string> = {
  "new/1.jpg": H.a, "new/2.jpg": H.b, "new/3.jpg": H.c,
  "old/1.jpg": H.aAlmost, "old/2.jpg": H.b, "old/9.jpg": H.d,
  "bldg/ext.jpg": H.c,
};
const hashOf = (u: string) => hashes[u];
const old: PhotoOwner = { id: 7, title: "Office in X", transaction_type: "rent", images: ["old/1.jpg", "old/2.jpg", "old/9.jpg"], area_sqm: 120, floor: 2 };
const neighbour: PhotoOwner = { id: 8, title: "Office in X, other floor", transaction_type: "rent", images: ["bldg/ext.jpg"], area_sqm: 120 };

test("hamming distance counts differing bits", () => {
  assert.equal(hammingDistance(H.a, H.a), 0);
  assert.equal(hammingDistance(H.a, H.aAlmost), 2);
  assert.equal(hammingDistance(H.a, H.b), 64);
});

test("2+ re-uploaded photos of another listing = same unit (refused)", () => {
  const self = { transaction_type: "rent", images: ["new/1.jpg", "new/2.jpg"], area_sqm: 120.5 };
  const m = sameUnitMatches(self, new Set(self.images), [old, neighbour], hashOf);
  assert.deepEqual(m.map((x) => [x.id, x.photos]), [[7, 2]]);
});

test("one shared photo (e.g. the building exterior) is allowed", () => {
  const self = { transaction_type: "rent", images: ["new/3.jpg", "new/1.jpg"], area_sqm: 120 };
  assert.deepEqual(sameUnitMatches(self, new Set(self.images), [neighbour], hashOf), []);
});

test("same unit for rent and for sale is allowed", () => {
  const self = { transaction_type: "sale", images: ["new/1.jpg", "new/2.jpg"], area_sqm: 120 };
  assert.deepEqual(sameUnitMatches(self, new Set(self.images), [old], hashOf), []);
});

test("editing without adding any of the shared photos is allowed", () => {
  const self = { id: 99, transaction_type: "rent", images: ["new/1.jpg", "new/2.jpg"], area_sqm: 120 };
  assert.deepEqual(sameUnitMatches(self, new Set(), [old], hashOf), []);
});

test("another unit of the same building (different size) may reuse its photos", () => {
  const self = { transaction_type: "rent", images: ["new/1.jpg", "new/2.jpg"], area_sqm: 500 };
  assert.deepEqual(sameUnitMatches(self, new Set(self.images), [old], hashOf), []);
});

test("same size on a different floor is a different unit", () => {
  const self = { transaction_type: "rent", images: ["new/1.jpg", "new/2.jpg"], area_sqm: 120, floor: 5 };
  assert.deepEqual(sameUnitMatches(self, new Set(self.images), [old], hashOf), []);
  // Floor 0 / empty means "not entered", so it doesn't count as different.
  const unknown = { transaction_type: "rent", images: ["new/1.jpg", "new/2.jpg"], area_sqm: 120, floor: 0 };
  assert.equal(sameUnitMatches(unknown, new Set(unknown.images), [old], hashOf).length, 1);
});

test("a listing never matches itself", () => {
  const self = { id: 7, transaction_type: "rent", images: ["old/1.jpg", "old/2.jpg"], area_sqm: 120 };
  assert.deepEqual(sameUnitMatches(self, new Set(self.images), [old], hashOf), []);
});

test("an upload and its stored 200px copy get the same fingerprint", async () => {
  // A small synthetic photo: a gradient with a block, as a JPEG "upload".
  const w = 640, h = 480, px = Buffer.alloc(w * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 3, block = x > 200 && x < 400 && y > 120 && y < 300;
    px[i] = block ? 30 : (x * 255) / w; px[i + 1] = block ? 30 : (y * 255) / h; px[i + 2] = 128;
  }
  const upload = await sharp(px, { raw: { width: w, height: h, channels: 3 } }).jpeg({ quality: 85 }).toBuffer();
  const stored200 = await sharp(upload).rotate().resize({ width: 200, withoutEnlargement: true }).webp({ quality: 70 }).toBuffer();
  assert.equal(await uploadFingerprint(upload), await photoFingerprint(stored200));
  // Re-saving the upload at another quality keeps it within the match distance.
  const resaved = await sharp(upload).jpeg({ quality: 60 }).toBuffer();
  assert.ok(hammingDistance(await uploadFingerprint(upload), await uploadFingerprint(resaved)) <= 4);
});
