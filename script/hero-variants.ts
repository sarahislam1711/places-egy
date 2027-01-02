// Phone-sized WebP copies of the hero photos (and other big photos) (22 Dec, PageSpeed "Improve
// image delivery"). The heroes are 1200px JPEGs of 130-180 KB; a phone only
// needs ~700-1000px. For each photo below this writes
// client/public/images/sized/{name}-{640,828,1080}.webp (only widths smaller
// than the original) and the list client/src/lib/hero-images.ts that
// heroSrcSet() reads. The original file stays the largest choice.
//
//   npx tsx script/hero-variants.ts            # after adding a hero photo below
//
// Existing copies are kept (re-run with --force to rebuild them).
import sharp from "sharp";
import { existsSync, mkdirSync, writeFileSync } from "fs";
import path from "path";

const HEROES = [
  "/images/hero-section.jpg", // home
  "/images/hero-main.jpg", // services, primary property, a guide
  "/images/offices-hero.jpg", // area fallback
  "/images/business-complex.jpg", // 6th October tile
  "/images/city-center-almaza.webp", // Sheraton tile
  "/images/new-cairo.jpg",
  "/images/Sheikh-zayed.jpg",
  "/images/Maadi.jpg",
  "/images/downtown-cairo.jpg",
  "/images/6thoctober .jpg",
  "/images/sheraton.jpg",
  // Home services panel (components/ServicesExplorer); hero-main and hero-section above too.
  "/images/leasing.jpg",
  "/images/investment-consultation.jpg",
  "/images/Allegria-Business-Park.jpg",
  "/images/places-egy-team.jpg", // why-places
];
const WIDTHS = [640, 828, 1080];
const PUBLIC = path.resolve(import.meta.dirname, "../client/public");
const force = process.argv.includes("--force");

const variantPath = (src: string, w: number) =>
  `/images/sized/${path.basename(src, path.extname(src)).trim().replace(/[^A-Za-z0-9]+/g, "-")}-${w}.webp`;

// Photo -> srcset (copies first, the original last at its own width).
const manifest: Record<string, string> = {};
mkdirSync(path.join(PUBLIC, "images/sized"), { recursive: true });
for (const src of HEROES) {
  const file = path.join(PUBLIC, src);
  if (!existsSync(file)) throw new Error(`missing ${src}`);
  const { width = 0 } = await sharp(file).metadata();
  const variants = WIDTHS.filter((w) => w < width);
  for (const w of variants) {
    const out = path.join(PUBLIC, variantPath(src, w));
    if (existsSync(out) && !force) continue;
    await sharp(file).rotate().resize({ width: w }).webp({ quality: 72 }).toFile(out);
  }
  if (variants.length) manifest[src] = [...variants.map((w) => `${encodeURI(variantPath(src, w))} ${w}w`), `${encodeURI(src)} ${width}w`].join(", ");
  console.log(src, width, variants.join(","));
}

writeFileSync(
  path.resolve(import.meta.dirname, "../client/src/lib/hero-images.ts"),
  `// Written by script/hero-variants.ts: do not edit by hand.\n` +
    `// Hero photo -> srcset with its phone-sized WebP copies in /images/sized (read by heroSrcSet in image-url.ts).\n` +
    `export const HERO_SRCSETS: Record<string, string> = ${JSON.stringify(manifest, null, 2)};\n`,
);
