import { supabaseAdmin } from "../supabase";
import { canonicalListingPath } from "../listing-redirect";
import { cleanListingDescription } from "../../client/src/lib/listing-text";
import type { ListingRow } from "../hotdesk";

// Published inventory for server-rendered pages and the sitemap.
// Cached briefly; admin saves/deletes call invalidateInventory() so changes
// show up on the next request.

export type SeoListing = ListingRow & {
  updated_at: string | null;
  created_at: string | null;
  path: string;
  // Arabic text (29 Nov). A listing has an Arabic page only once title_ar exists.
  title_ar?: string | null;
  description_ar?: string | null;
};

/** The listing's Arabic page exists (and is paired with the English one). */
export const hasArabic = (l: { title_ar?: string | null }) => !!l.title_ar?.trim();
/** "/listings/12-office…" → "/ar/listings/12-office…" */
export const arabicListingPath = (l: { path: string }) => `/ar${l.path}`;

const TTL_MS = 60_000;
let cache: { at: number; rows: SeoListing[] } | null = null;
let inflight: Promise<SeoListing[]> | null = null;

const FIELDS =
  "id,title,description,transaction_type,property_type,subtype,developer,project,location,location_area,street_name,building_name," +
  "price,currency,price_per_meter,area_sqm,outdoor_area_sqm,outdoor_price_per_meter,outdoor_area_type,price_is_lump_sum,floor,parking,furnishing,maintenance_fees,maintenance_status," +
  "delivery_date,images,is_test,rental_status,rental_start,rental_end,updated_at,created_at,title_ar,description_ar";

// Columns added by sql/listings-outdoor-and-fx.sql. If the code is deployed
// before that migration runs, the query is retried without them so listing
// pages keep working (the extra-area features just stay off until it runs).
const NEW_COLUMNS = ["outdoor_area_sqm", "outdoor_price_per_meter", "outdoor_area_type", "price_is_lump_sum", "street_name", "building_name", "title_ar", "description_ar"];
const LEGACY_FIELDS = FIELDS.split(",").filter((f) => !NEW_COLUMNS.includes(f)).join(",");
let fields = FIELDS;

async function load(): Promise<SeoListing[]> {
  try {
    return await loadWith(fields);
  } catch (err) {
    const msg = String((err as { message?: string })?.message ?? err);
    if (fields === FIELDS && /column|does not exist|42703/i.test(msg)) {
      console.warn("[seo] new listing columns missing (run sql/listings-outdoor-and-fx.sql); using the old ones");
      fields = LEGACY_FIELDS;
      return loadWith(fields);
    }
    throw err;
  }
}

async function loadWith(select: string): Promise<SeoListing[]> {
  if (!supabaseAdmin) return [];
  const rows: SeoListing[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabaseAdmin
      .from("listings")
      .select(select)
      .eq("is_test", false)
      .eq("property_type", "admin")
      .order("id", { ascending: false })
      .range(from, from + 999);
    if (error) throw error;
    for (const r of data as unknown as ListingRow[]) {
      // Quotation marks pasted into descriptions are dropped (14 Dec).
      const row = r as SeoListing;
      rows.push({ ...row, description: cleanListingDescription(row.description), description_ar: cleanListingDescription(row.description_ar), path: canonicalListingPath(r) });
    }
    if (data.length < 1000) break;
  }
  return sortForDisplay(rows);
}

// Same order as the SPA's default "Newest first": available before rented,
// then most recently updated.
export function sortForDisplay<T extends { rental_status?: string | null; updated_at: string | null; id: number }>(rows: T[]): T[] {
  return [...rows].sort(
    (a, b) =>
      Number(a.rental_status === "rented") - Number(b.rental_status === "rented") ||
      (b.updated_at ?? "").localeCompare(a.updated_at ?? "") ||
      b.id - a.id,
  );
}

/** Published (non-test) listings in display order. Serves stale data if Supabase fails. */
export async function getInventory(): Promise<SeoListing[]> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.rows;
  if (!inflight) {
    inflight = load()
      .then((rows) => {
        cache = { at: Date.now(), rows };
        return rows;
      })
      .catch((err) => {
        console.warn("[seo] inventory load failed:", err?.message ?? err);
        return cache?.rows ?? [];
      })
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

export async function getListingById(id: number): Promise<SeoListing | undefined> {
  return (await getInventory()).find((l) => l.id === id);
}

export function invalidateInventory(): void {
  cache = null;
}

// ── Chinese and Turkish listing text (19 Dec) ───────────────────────────────
// listing_translations, one row per listing and language. Loaded whole (title
// + description for ~1,000 listings is small) and cached like the inventory.

export type IntlListingText = { title: string; description: string };
type TranslationMaps = Record<"zh" | "tr", Map<number, IntlListingText>>;
let translations: { at: number; maps: TranslationMaps } | null = null;
let translationsInflight: Promise<TranslationMaps> | null = null;

async function loadTranslations(): Promise<TranslationMaps> {
  const maps: TranslationMaps = { zh: new Map(), tr: new Map() };
  if (!supabaseAdmin) return maps;
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabaseAdmin
      .from("listing_translations")
      .select("listing_id,lang,title,description")
      .order("listing_id")
      .range(from, from + 999);
    if (error) throw error;
    for (const r of data ?? []) {
      if ((r.lang === "zh" || r.lang === "tr") && r.title?.trim()) {
        maps[r.lang as "zh" | "tr"].set(r.listing_id, { title: r.title, description: cleanListingDescription(r.description) ?? "" });
      }
    }
    if (!data || data.length < 1000) break;
  }
  return maps;
}

/** Every listing's Chinese or Turkish text (empty map when the table is missing or fails). */
export async function getListingTranslations(lang: "zh" | "tr"): Promise<Map<number, IntlListingText>> {
  if (translations && Date.now() - translations.at < TTL_MS) return translations.maps[lang];
  translationsInflight ??= loadTranslations()
    .then((maps) => {
      translations = { at: Date.now(), maps };
      return maps;
    })
    .catch((err) => {
      console.warn("[seo] listing translations load failed:", err?.message ?? err);
      return translations?.maps ?? { zh: new Map(), tr: new Map() };
    })
    .finally(() => {
      translationsInflight = null;
    });
  return (await translationsInflight)[lang];
}

export function invalidateListingTranslations(): void {
  translations = null;
}
