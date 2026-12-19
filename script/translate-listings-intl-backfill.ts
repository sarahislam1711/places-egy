import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@supabase/supabase-js";
import { MODEL, OUTPUT_SCHEMA_INTL, cleanIntl, systemIntl, userMessage, type IntlListingLang, type IntlText } from "../server/listing-translate";

// One-off backfill (19 Dec 2026): Chinese and Turkish title + description for
// every listing that has none yet, through the Message Batches API (half
// price, usually done within an hour). Rows the team edited (source =
// "edited") are never touched. The /zh and /tr listing pages are noindex.
//
//   railway run --service places-egy npx tsx script/translate-listings-intl-backfill.ts --dry-run           # count + cost, sends nothing
//   railway run --service places-egy npx tsx script/translate-listings-intl-backfill.ts --limit 5           # small test batch
//   railway run --service places-egy npx tsx script/translate-listings-intl-backfill.ts                     # everything
//   railway run --service places-egy npx tsx script/translate-listings-intl-backfill.ts --resume msgbatch_… # write results of a batch
//   add --lang zh or --lang tr to do one language only.
//
// Run with `railway run` so the keys come from Railway and are never printed.

const sb = createClient(process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
const anthropic = new Anthropic();
const args = process.argv.slice(2);
const arg = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const dryRun = args.includes("--dry-run");
const resumeId = arg("--resume");
const limit = arg("--limit") ? Number(arg("--limit")) : Infinity;
const langs: IntlListingLang[] = arg("--lang") ? [arg("--lang") as IntlListingLang] : ["zh", "tr"];

type Row = { id: number; title: string; description: string | null };
type Job = Row & { lang: IntlListingLang };

async function allRows<T>(table: string, select: string): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from(table).select(select).order(table === "listings" ? "id" : "listing_id").range(from, from + 999);
    if (error) throw error;
    out.push(...((data ?? []) as T[]));
    if (!data || data.length < 1000) break;
  }
  return out;
}

async function pending(): Promise<Job[]> {
  const listings = await allRows<Row & { is_test: boolean; property_type: string | null }>("listings", "id,title,description,is_test,property_type");
  const done = await allRows<{ listing_id: number; lang: string }>("listing_translations", "listing_id,lang");
  const have = new Set(done.map((d) => `${d.listing_id}:${d.lang}`));
  const jobs: Job[] = [];
  for (const lang of langs) {
    for (const l of listings) {
      // Only the listings the site shows (office inventory, not test units).
      if (l.is_test || l.property_type !== "admin" || !l.title?.trim() || have.has(`${l.id}:${lang}`)) continue;
      jobs.push({ id: l.id, title: l.title, description: l.description, lang });
    }
  }
  return jobs.slice(0, limit);
}

async function apply(batchId: string, jobs: Map<string, Job>) {
  let ok = 0;
  let failed = 0;
  let inTok = 0;
  let outTok = 0;
  for await (const result of await anthropic.messages.batches.results(batchId)) {
    const [, lang, idStr] = result.custom_id.split("-");
    const id = Number(idStr);
    if (result.result.type !== "succeeded") {
      failed++;
      console.warn(`  #${id} ${lang}: ${result.result.type}`);
      continue;
    }
    const msg = result.result.message;
    inTok += msg.usage.input_tokens;
    outTok += msg.usage.output_tokens;
    try {
      if (msg.stop_reason !== "end_turn") throw new Error(`stop_reason ${msg.stop_reason}`);
      const text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("");
      const parsed = JSON.parse(text) as IntlText;
      if (!parsed.title?.trim()) throw new Error("empty title");
      const english = jobs.get(result.custom_id)?.description ?? "";
      const t = cleanIntl(parsed, english.trim());
      // Never overwrite the team's corrected text.
      const { data: existing } = await sb.from("listing_translations").select("source").eq("listing_id", id).eq("lang", lang).maybeSingle();
      if (existing?.source === "edited") continue;
      const { error } = await sb
        .from("listing_translations")
        .upsert({ listing_id: id, lang, title: t.title, description: t.description, source: "auto", updated_at: new Date().toISOString() });
      if (error) throw error;
      ok++;
    } catch (err) {
      failed++;
      console.warn(`  #${id} ${lang}: ${(err as Error).message}`);
    }
  }
  const cost = (inTok * 4 + outTok * 20) / 1e6 / 2;
  console.log(`\nWritten ${ok}, failed ${failed}. Tokens ${inTok} in / ${outTok} out ≈ $${cost.toFixed(2)} (batch price).`);
}

async function main() {
  const jobs = await pending();
  const byId = new Map(jobs.map((j) => [`listing-${j.lang}-${j.id}`, j]));
  const count = (lang: string) => jobs.filter((j) => j.lang === lang).length;
  console.log(`To translate: ${langs.map((l) => `${l} ${count(l)}`).join(", ")}.`);

  if (resumeId) return apply(resumeId, byId);
  if (dryRun) {
    // Same estimate as the Arabic run: ~1,800 input + ~460 output tokens per listing.
    const est = (jobs.length * (1800 * 4 + 460 * 20)) / 1e6 / 2;
    console.log(`Estimated cost at batch price: about $${est.toFixed(2)}. Nothing sent.`);
    return;
  }
  if (!jobs.length) return;

  const batch = await anthropic.messages.batches.create({
    requests: jobs.map((j) => ({
      custom_id: `listing-${j.lang}-${j.id}`,
      params: {
        model: MODEL,
        max_tokens: 16000,
        output_config: { effort: "low", format: { type: "json_schema", schema: OUTPUT_SCHEMA_INTL } },
        system: systemIntl(j.lang),
        messages: [{ role: "user", content: userMessage((j.title ?? "").trim(), (j.description ?? "").trim()) }],
      },
    })),
  });
  console.log(`Batch ${batch.id} submitted (${jobs.length} translations). Waiting…`);
  for (;;) {
    const b = await anthropic.messages.batches.retrieve(batch.id);
    if (b.processing_status === "ended") break;
    console.log(`  ${new Date().toISOString().slice(11, 19)} processing ${b.request_counts.processing}, done ${b.request_counts.succeeded}`);
    await new Promise((r) => setTimeout(r, 60_000));
  }
  await apply(batch.id, byId);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
