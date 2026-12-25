// Shared by the listing page, the build-time listing prerender, and the admin
// save path. Keep free of "@/" imports: scripts and the server import it directly.

/**
 * Double quotation marks pasted into descriptions ("Now offered for rent: …")
 * are removed everywhere a description is shown or saved (14 Dec): on save
 * (server/routes.ts), in the server render (server/seo/data.ts) and on the
 * listing page. Straight and curly double quotes only; Markdown is untouched.
 */
export function cleanListingDescription<T extends string | null | undefined>(text: T): T {
  if (typeof text !== "string") return text;
  return text.replace(/["\u201C\u201D\u201E\u201F]/g, "").trim() as T;
}

// Titles get pasted from WhatsApp (*bold*) or Markdown (# heading).
export function cleanListingTitle(title: string): string {
  return title
    .replace(/^\s*#+\s*/, "")
    .replace(/[*`~]+/g, "")
    .replace(/\s+/g, " ")
    .replace(/^[\s|]+|[\s|]+$/g, "")
    .trim();
}

/**
 * A hand-typed place (district or project) for English pages: every word starts
 * with a capital ("new cairo" → "New Cairo", "south 90th street-new cairo" →
 * "South 90th Street-New Cairo"). Words already capitalised or in capitals
 * ("CFC", "iPark") stay as typed; small joining words stay lowercase
 * ("Mall of Arabia"). Stray "|" separators at the ends are dropped.
 */
const SMALL_WORDS = new Set(["of", "the", "and", "in", "on", "by", "at", "for", "a", "an", "to"]);
export function placeName(name: string | null | undefined): string {
  return (name ?? "")
    .replace(/^[\s|·,-]+|[\s|·,-]+$/g, "")
    .replace(/\s+/g, " ")
    .split(" ")
    .map((word, i) =>
      /[A-Z]/.test(word) ? word : word.replace(/(^|[-/(])([a-z])([^-/(]*)/g, (m, sep: string, first: string, rest: string, offset: number) =>
        i > 0 && offset === 0 && SMALL_WORDS.has(first + rest) ? m : sep + first.toUpperCase() + rest,
      ),
    )
    .join(" ");
}

/** The listing's district for English pages, or "" when it only repeats the area ("new cairo" under New Cairo). */
export function districtName(l: { location?: string | null; location_area?: string | null }): string {
  const d = placeName(l.location_area);
  const norm = (v: string) => v.toLowerCase().replace(/[-_\s]+/g, " ").trim();
  return d && norm(d) !== norm(l.location ?? "") ? d : "";
}

/**
 * <title> for a listing page (29 Nov): no colons and at most 60 characters.
 * Hand-typed listing names that run long drop their trailing " | finishing"
 * part first; if still long, the title is built from the listing's data
 * ("Office for Rent in Mivida Business Park – 1,570 m² | PLACES"). The
 * page's H1 keeps the name the team typed.
 */
export interface ListingTitleData {
  transaction_type?: string | null;
  project?: string | null;
  location?: string | null;
  area_sqm?: number | string | null;
  property_type?: string | null;
  subtype?: string | null;
}
export function listingPageTitle(title: string, l?: ListingTitleData): string {
  const fits = (x: string) => `${x} | PLACES`.length <= 60;
  let t = cleanListingTitle(title).replace(/\s*:\s*/g, " – ");
  while (!fits(t) && t.includes(" | ")) t = t.slice(0, t.lastIndexOf(" | ")).trim();
  if (!fits(t)) t = t.replace(/^Administrative /, "Admin ").replace(/ SQM\b/, " m²");
  if (!fits(t) && l) {
    const building = /building/i.test(`${l.subtype ?? ""} ${title}`);
    const kind = building ? "Admin Building" : "Office";
    const tx = l.transaction_type === "rent" ? "for Rent" : "for Sale";
    const size = Number(l.area_sqm) > 0 ? ` – ${Number(l.area_sqm).toLocaleString("en-US")} m²` : "";
    const places = [l.project, l.location].map((p) => (p ?? "").trim()).filter(Boolean);
    const options = places.flatMap((p) => [`${kind} ${tx} in ${p}${size}`, `${kind} ${tx} in ${p}`]);
    t = options.find(fits) ?? t;
  }
  return `${t} | PLACES`;
}

// "Rented · available from 1 Feb 2027" / "Rented · date to be confirmed".
export function rentedLabel(l: { rental_end?: string | null }): string {
  if (!l.rental_end) return "Rented · date to be confirmed";
  const d = new Date(`${l.rental_end}T00:00:00`);
  const date = d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return `Rented · available from ${date}`;
}

// Descriptions are markdown; search snippets need plain text of ~155 chars.
export function listingSnippet(markdown: string, max = 155): string {
  const text = markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}(#{1,6}|[-*+]|\d+[.)])\s+/gm, "")
    .replace(/[*_`~>#|]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:–—-]+$/, "") + "…";
}

/** Plain text of a Markdown description, one line. */
function plainText(markdown: string): string {
  return markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}(#{1,6}|[-*+]|\d+[.)])\s+/gm, "")
    .replace(/[*_`~>#|]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Search description that is never cut mid-sentence (22 Dec): `lead`, then
 * whole sentences of the description while they fit in `max`. Returns "" when
 * there is no lead and the first sentence alone is too long.
 */
export function wholeSentenceSnippet(markdown: string, lead = "", max = 155): string {
  let out = lead.trim();
  for (const sentence of plainText(markdown).split(/(?<=[.!?؟])\s+/)) {
    if (!sentence) continue;
    const next = out ? `${out} ${sentence}` : sentence;
    if (next.length > max) break;
    out = next;
  }
  return out;
}

const CONDITION_WORDS: Record<string, string> = {
  "core-shell": "core and shell",
  finished: "finished",
  "semi-finished": "semi-finished",
  "fully-finished": "fully finished",
  furnished: "furnished",
  serviced: "serviced",
};

/**
 * English listing description (22 Dec): the facts first ("Office for rent in
 * Granoy, New Cairo, 41 m², finished."), then whole sentences of the team's
 * text that fit. No price: the page and the server format prices differently,
 * and both must write the same description.
 */
export function listingMetaDescription(l: {
  description?: string | null;
  transaction_type?: string | null;
  property_type?: string | null;
  project?: string | null;
  location?: string | null;
  area_sqm?: number | null;
  outdoor_area_sqm?: number | null;
  outdoor_area_type?: string | null;
  furnishing?: string | null;
}): string {
  const tx = (l.transaction_type ?? "").toLowerCase();
  const deal = tx === "rent" ? "for rent" : "for sale";
  const unit = l.property_type === "commercial" ? "commercial unit" : "office";
  const kind = tx === "income-property" ? `Leased ${unit}` : unit[0].toUpperCase() + unit.slice(1);
  const project = placeName(l.project);
  const location = placeName(l.location);
  const where = [project && project.toLowerCase() !== location.toLowerCase() ? project : "", location].filter(Boolean).join(", ");
  const parts = [
    `${kind} ${deal}${where ? ` in ${where}` : ""}`,
    l.area_sqm ? areaLabel(l) : "",
    CONDITION_WORDS[l.furnishing ?? ""] ?? "",
  ].filter(Boolean);
  const body = wholeSentenceSnippet(cleanListingDescription(l.description ?? ""), `${parts.join(", ")}.`);
  // Room left: one line on what PLACES does for the visitor.
  const close = tx === "rent" ? "Tenant representation with PLACES is free." : "Book a viewing with PLACES.";
  return `${body} ${close}`.length <= 155 ? `${body} ${close}` : body;
}

// "650 m² + 350 m² roof" when the unit has an extra (outdoor/roof/terrace/garden) area,
// else "650 m²". area_sqm is always the unit itself.
export function areaLabel(l: { area_sqm?: number | null; outdoor_area_sqm?: number | null; outdoor_area_type?: string | null }): string {
  const fmt = (n: number) => Number(n).toLocaleString("en-US");
  const word = ["roof", "terrace", "garden"].includes(l.outdoor_area_type ?? "") ? l.outdoor_area_type : "outdoor";
  const main = l.area_sqm ? `${fmt(l.area_sqm)} m²` : "";
  const outdoor = l.outdoor_area_sqm ? `${fmt(l.outdoor_area_sqm)} m² ${word}` : "";
  return [main, outdoor].filter(Boolean).join(" + ");
}
