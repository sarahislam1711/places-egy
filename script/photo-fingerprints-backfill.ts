// Fingerprint every listing photo that has none yet (server/photo-fingerprint.ts).
// Uses the small 200px WebP copy of each photo (falls back to the original), so
// a full run downloads ~60 MB. Safe to re-run: only missing photos are fetched.
//   railway run --service places-egy npx tsx script/photo-fingerprints-backfill.ts [--dry-run] [--compare N]
//   --compare N  : for N photos, also hash the original and print the distance (sanity check)
import { supabaseAdmin } from "../server/supabase";
import { photoFingerprint, uploadFingerprint, hammingDistance, recordFingerprint } from "../server/photo-fingerprint";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const compareN = args.includes("--compare") ? Number(args[args.indexOf("--compare") + 1]) || 0 : 0;

const small = (url: string) => url.replace(/(\/listings-images\/[^/?#]+?)\.(jpe?g|png|webp|gif|avif)$/i, "$1.w200.webp");

async function fetchBuffer(url: string): Promise<Buffer | null> {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(20_000) });
    if (!r.ok) return null;
    return Buffer.from(await r.arrayBuffer());
  } catch {
    return null;
  }
}

async function main() {
  if (!supabaseAdmin) throw new Error("Supabase env missing (run with railway run)");
  const { data: listings, error } = await supabaseAdmin.from("listings").select("id,images");
  if (error) throw error;
  const urls = [...new Set((listings ?? []).flatMap((l) => (l.images ?? []) as string[]).filter(Boolean))];
  const have = new Set<string>();
  for (let from = 0; ; from += 1000) {
    const { data } = await supabaseAdmin.from("listing_photo_fingerprints").select("image_url").range(from, from + 999);
    (data ?? []).forEach((r) => have.add(r.image_url));
    if (!data || data.length < 1000) break;
  }
  const todo = urls.filter((u) => !have.has(u));
  console.log(`${urls.length} photos on listings, ${have.size} already fingerprinted, ${todo.length} to do${dryRun ? " (dry run)" : ""}`);

  if (compareN) {
    const ds: number[] = [];
    for (const u of todo.slice(0, compareN)) {
      const [a, b] = await Promise.all([fetchBuffer(small(u)), fetchBuffer(u)]);
      if (!a || !b) continue;
      ds.push(hammingDistance(await photoFingerprint(a), await uploadFingerprint(b)));
    }
    ds.sort((x, y) => x - y);
    console.log(`small copy vs original, ${ds.length} photos: distances ${JSON.stringify(ds)}`);
    return;
  }
  if (dryRun) return;

  let done = 0, failed = 0, fromOriginal = 0;
  const queue = [...todo];
  const worker = async () => {
    for (let u = queue.shift(); u; u = queue.shift()) {
      let buf = await fetchBuffer(small(u));
      let viaOriginal = false;
      if (!buf) { buf = await fetchBuffer(u); viaOriginal = !!buf; if (buf) fromOriginal++; }
      if (!buf) { failed++; continue; }
      try {
        await recordFingerprint(u, viaOriginal ? await uploadFingerprint(buf) : await photoFingerprint(buf));
        done++;
      } catch { failed++; }
      if ((done + failed) % 250 === 0) console.log(`  ${done + failed}/${todo.length}`);
    }
  };
  await Promise.all(Array.from({ length: 8 }, worker));
  console.log(`done: ${done} fingerprinted (${fromOriginal} from the original photo), ${failed} failed`);
}
main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
