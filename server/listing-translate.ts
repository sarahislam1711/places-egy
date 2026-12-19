import Anthropic from "@anthropic-ai/sdk";
import { supabaseAdmin } from "./supabase";
import { sendAdminAlert } from "./alerts";

// Arabic title + description for listings (29 Nov 2026).
//
// After the admin creates or edits a listing, the English title/description
// are translated in the background and stored in title_ar / description_ar
// (description_ar_source = "auto"). A save never waits for this and never fails
// because of it: no key, an API error or a bad response is logged and skipped.
// Text the team corrected in the admin (description_ar_source = "edited") is
// never overwritten.

export const MODEL = "claude-opus-5-5";

export const SYSTEM = `You translate office real estate listings from English to Arabic for PLACES, an administrative-office advisory firm in Cairo, Egypt. Readers are Egyptian companies looking to rent or buy offices.

Write professional Modern Standard Arabic (not Egyptian colloquial). Translate faithfully: keep every fact, number, size, price, floor, date and condition exactly as in the English, and do not add, remove or soften anything.

Rules:
- The brand is always "PLACES" in Latin letters.
- Project, compound, mall, building and developer names stay exactly as written in Latin (e.g. Mivida Business Park, The Waterway, Cairo Festival City, SODIC, Emaar).
- Areas and streets: New Cairo / Fifth Settlement = التجمع الخامس; Sheikh Zayed = الشيخ زايد; 6th October / October = 6 أكتوبر; Downtown Cairo = وسط البلد; Maadi = المعادي; New Maadi = المعادي الجديدة; Sheraton = شيراتون; Heliopolis = مصر الجديدة; Nasr City = مدينة نصر; Katameya = القطامية; New Administrative Capital = العاصمة الإدارية الجديدة; North 90th Street = شارع التسعين الشمالي; South 90th Street = شارع التسعين الجنوبي; Ring Road = الطريق الدائري.
- Terms: administrative office = مكتب إداري; office building / administrative building = مبنى إداري; business park = بيزنس بارك; mixed-use = متعدد الاستخدامات; strip mall = ستريب مول; mall = مول; medical = طبي; clinic = عيادة; core and shell = كور آند شل; fully finished = تشطيب كامل; semi-finished = نصف تشطيب; finished = متشطب; furnished = مفروش; fit-out = تشطيب; for rent = للإيجار; for sale = للبيع; leased / income-generating = مؤجر / مدر للدخل; maintenance = الصيانة; loading = نسبة التحميل; terrace = تراس; roof = روف; parking = موقف سيارات / أماكن انتظار.
- Units: sqm / SQM / m2 / m² = م²; EGP = ج.م; USD / $ = دولار. Use Western digits (0-9), never Arabic-Indic digits.
- Never use the words سمسار or ريسيل.
- Keep the structure of the description: same paragraphs, line breaks, bullet points and Markdown markers (#, -, *, **).
- The title: translate it as a short listing title in the same order of information as the English, without a colon.

Return only the JSON object.`;

export const OUTPUT_SCHEMA = {
  type: "object",
  properties: {
    title_ar: { type: "string" },
    description_ar: { type: "string" },
  },
  required: ["title_ar", "description_ar"],
  additionalProperties: false,
} as const;

let client: Anthropic | null = null;
function getClient(): Anthropic | null {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  client ??= new Anthropic();
  return client;
}

export type ListingText = { title?: string | null; description?: string | null };
export type ArabicText = { title_ar: string; description_ar: string };

/** Translate one listing's title + description. Throws on any failure. */
export async function translateListing(l: ListingText): Promise<ArabicText & { inputTokens: number; outputTokens: number }> {
  const c = getClient();
  if (!c) throw new Error("ANTHROPIC_API_KEY not set");
  const title = (l.title ?? "").trim();
  const description = (l.description ?? "").trim();
  const response = await c.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    // Server-side fallback if the model declines (rare for this content).
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    // Translation is routine work: low effort keeps it fast and cheap.
    output_config: { effort: "low", format: { type: "json_schema", schema: OUTPUT_SCHEMA } },
    system: SYSTEM,
    messages: [
      {
        role: "user",
        content: userMessage(title, description),
      },
    ],
  });
  if (response.stop_reason === "refusal") throw new Error("translation declined");
  if (response.stop_reason === "max_tokens") throw new Error("translation cut off (max_tokens)");
  const text = response.content.map((b) => (b.type === "text" ? b.text : "")).join("");
  const parsed = JSON.parse(text) as ArabicText;
  if (!parsed.title_ar?.trim()) throw new Error("empty Arabic title");
  return {
    ...cleanArabic(parsed, description),
    inputTokens: response.usage.input_tokens,
    outputTokens: response.usage.output_tokens,
  };
}

/** Western digits, trimmed, empty description when the English has none. */
export function cleanArabic(parsed: ArabicText, englishDescription: string): ArabicText {
  const west = (s: string) => s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
  return {
    title_ar: west(parsed.title_ar).trim(),
    description_ar: englishDescription ? west(parsed.description_ar).trim() : "",
  };
}

/** The user message for one listing (shared with the batch backfill). */
export const userMessage = (title: string, description: string) =>
  `Title:\n${title}\n\nDescription:\n${description || "(no description)"}`;

// ── Background queue: one translation at a time, never blocks a save ────────
const queued = new Set<number>();
let chain: Promise<void> = Promise.resolve();

/**
 * Translate a listing in the background and store the result. `onDone` runs
 * after a successful write (e.g. to refresh cached pages).
 */
export function queueListingTranslation(id: number, onDone?: () => void): void {
  if (!getClient() || !supabaseAdmin || queued.has(id)) return;
  queued.add(id);
  chain = chain
    .then(async () => {
      const { data: row, error } = await supabaseAdmin!
        .from("listings")
        .select("id,title,description,description_ar_source")
        .eq("id", id)
        .single();
      if (error || !row) return;
      if (row.description_ar_source === "edited") return; // the team's Arabic wins
      const ar = await translateListing(row);
      const { error: upErr } = await supabaseAdmin!
        .from("listings")
        .update({
          title_ar: ar.title_ar,
          description_ar: ar.description_ar,
          description_ar_source: "auto",
          description_ar_updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        // NULL-safe: a plain "<> 'edited'" would skip new listings (source is NULL).
        .or("description_ar_source.is.null,description_ar_source.neq.edited");
      if (upErr) throw upErr;
      console.log(`[translate] listing ${id} → Arabic (${ar.inputTokens} in / ${ar.outputTokens} out tokens)`);
      onDone?.();
    })
    .catch((err) => {
      console.error(`[translate] listing ${id} failed:`, (err as Error).message);
      // 19 Dec: a failed translation used to be silent; the Monday report also
      // lists every live listing still without Arabic.
      void sendAdminAlert(
        "translate-ar",
        `Arabic translation failed for listing #${id}`,
        `The listing is saved and live in English, but its Arabic title and description could not be written.\n` +
          `Error: ${(err as Error).message}\n\n` +
          `Saving the listing again in the admin retries it. If many fail, check the Anthropic API credit.`,
      );
    })
    .finally(() => queued.delete(id));
}

// ── Chinese and Turkish (19 Dec 2026) ───────────────────────────────────────
// Same idea as Arabic, stored in listing_translations (one row per listing and
// language). Those pages are noindex. A row the team corrected (source =
// "edited") is never overwritten.

export type IntlListingLang = "zh" | "tr";
export const INTL_LISTING_LANGS: IntlListingLang[] = ["zh", "tr"];

const INTL_RULES: Record<IntlListingLang, { reader: string; language: string; terms: string; units: string }> = {
  zh: {
    reader: "Chinese companies (from mainland China) looking to rent or buy offices in Cairo",
    language: "Simplified Chinese (zh-Hans), in a professional commercial real estate register",
    terms:
      "Areas: New Cairo / Fifth Settlement = 新开罗; Sheikh Zayed = 谢赫扎耶德; 6th October = 十月六日城; Downtown Cairo = 开罗市中心; Maadi = 马阿迪; Sheraton = 喜来登区; Heliopolis = 赫利奥波利斯; Nasr City = 纳斯尔城; New Administrative Capital = 新行政首都; North/South 90th Street = 北/南90号街; Ring Road = 环路. Terms: administrative office = 办公室 / 写字楼; office building = 写字楼; business park = 商务园区; mixed-use = 综合体项目; mall = 购物中心; clinic = 诊所; core and shell = 毛坯; semi-finished = 简装; finished = 精装; fully finished = 全精装; furnished = 带家具; for rent = 出租; for sale = 出售; leased / income-generating = 带租约 / 收租型; maintenance = 物业维护费; loading = 公摊比例; terrace = 露台; roof = 屋顶; parking = 车位.",
    units: "sqm / SQM / m2 = m²; EGP = 埃及镑; USD / $ = 美元. Use Western digits.",
  },
  tr: {
    reader: "Turkish companies looking to rent or buy offices in Cairo",
    language: "formal, professional Turkish (siz form)",
    terms:
      "Areas: New Cairo / Fifth Settlement = Yeni Kahire; Sheikh Zayed = Şeyh Zayed; 6th October = 6 Ekim; Downtown Cairo = Kahire şehir merkezi; Maadi = Maadi; Sheraton = Sheraton; Heliopolis = Heliopolis; Nasr City = Nasr City; New Administrative Capital = Yeni İdari Başkent; North/South 90th Street = Kuzey/Güney 90. Cadde; Ring Road = Çevre yolu. Terms: administrative office = ofis; office building = ofis binası; business park = iş parkı; mixed-use = karma kullanımlı; mall = alışveriş merkezi; clinic = klinik; core and shell = kaba inşaat; semi-finished = yarı bitmiş; finished = bitmiş; fully finished = tam bitmiş; furnished = mobilyalı; for rent = kiralık; for sale = satılık; leased / income-generating = kiracılı / kira getirili; maintenance = aidat / bakım ücreti; loading = ortak alan payı; terrace = teras; roof = çatı katı; parking = otopark.",
    units: "sqm / SQM / m2 = m²; EGP and USD stay as EGP and USD. Use Western digits.",
  },
};

export const systemIntl = (lang: IntlListingLang) => {
  const r = INTL_RULES[lang];
  return `You translate office real estate listings from English to ${r.language} for PLACES, an administrative-office advisory firm in Cairo, Egypt. Readers are ${r.reader}.

Translate faithfully: keep every fact, number, size, price, floor, date and condition exactly as in the English, and do not add, remove or soften anything.

Rules:
- The brand is always "PLACES" in Latin letters.
- Project, compound, mall, building and developer names stay exactly as written in Latin (e.g. Mivida Business Park, The Waterway, Cairo Festival City, SODIC, Emaar).
- ${r.terms}
- Units: ${r.units}
- Keep the structure of the description: same paragraphs, line breaks, bullet points and Markdown markers (#, -, *, **).
- The title: translate it as a short listing title in the same order of information as the English, without a colon.

Return only the JSON object.`;
};

export const OUTPUT_SCHEMA_INTL = {
  type: "object",
  properties: { title: { type: "string" }, description: { type: "string" } },
  required: ["title", "description"],
  additionalProperties: false,
} as const;

export type IntlText = { title: string; description: string };

/** Trimmed, Western digits (zh full-width digits too), empty description when the English has none. */
export function cleanIntl(parsed: IntlText, englishDescription: string): IntlText {
  const west = (s: string) => s.replace(/[０-９]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 0xfee0));
  return {
    title: west(parsed.title).replace(/\s*[:：]\s*/g, " – ").trim(),
    description: englishDescription ? west(parsed.description).trim() : "",
  };
}

/** Translate one listing into Chinese or Turkish. Throws on any failure. */
export async function translateListingIntl(l: ListingText, lang: IntlListingLang): Promise<IntlText & { inputTokens: number; outputTokens: number }> {
  const c = getClient();
  if (!c) throw new Error("ANTHROPIC_API_KEY not set");
  const title = (l.title ?? "").trim();
  const description = (l.description ?? "").trim();
  const response = await c.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: { type: "json_schema", schema: OUTPUT_SCHEMA_INTL } },
    system: systemIntl(lang),
    messages: [{ role: "user", content: userMessage(title, description) }],
  });
  if (response.stop_reason === "refusal") throw new Error("translation declined");
  if (response.stop_reason === "max_tokens") throw new Error("translation cut off (max_tokens)");
  const text = response.content.map((b) => (b.type === "text" ? b.text : "")).join("");
  const parsed = JSON.parse(text) as IntlText;
  if (!parsed.title?.trim()) throw new Error(`empty ${lang} title`);
  return { ...cleanIntl(parsed, description), inputTokens: response.usage.input_tokens, outputTokens: response.usage.output_tokens };
}

/** Write a translation unless the team edited that language's text. */
export async function saveIntlTranslation(id: number, lang: IntlListingLang, t: IntlText): Promise<boolean> {
  if (!supabaseAdmin) return false;
  const { data: existing } = await supabaseAdmin
    .from("listing_translations")
    .select("source")
    .eq("listing_id", id)
    .eq("lang", lang)
    .maybeSingle();
  if (existing?.source === "edited") return false;
  const { error } = await supabaseAdmin
    .from("listing_translations")
    .upsert({ listing_id: id, lang, title: t.title, description: t.description, source: "auto", updated_at: new Date().toISOString() });
  if (error) throw error;
  return true;
}

/** Background Chinese + Turkish translation after a save (same one-at-a-time chain). */
export function queueIntlTranslations(id: number, onDone?: () => void): void {
  if (!getClient() || !supabaseAdmin) return;
  for (const lang of INTL_LISTING_LANGS) {
    const key = `${id}:${lang}`;
    if (queuedIntl.has(key)) continue;
    queuedIntl.add(key);
    chain = chain
      .then(async () => {
        const { data: row, error } = await supabaseAdmin!.from("listings").select("id,title,description").eq("id", id).single();
        if (error || !row) return;
        const t = await translateListingIntl(row, lang);
        if (await saveIntlTranslation(id, lang, t)) {
          console.log(`[translate] listing ${id} → ${lang} (${t.inputTokens} in / ${t.outputTokens} out tokens)`);
          onDone?.();
        }
      })
      .catch((err) => {
        console.error(`[translate] listing ${id} ${lang} failed:`, (err as Error).message);
        void sendAdminAlert(
          "translate-intl",
          `Chinese/Turkish translation failed for listing #${id} (${lang})`,
          `The listing is live; its ${lang === "zh" ? "Chinese" : "Turkish"} page shows the English version until this works.\nError: ${(err as Error).message}`,
        );
      })
      .finally(() => queuedIntl.delete(key));
  }
}
const queuedIntl = new Set<string>();
