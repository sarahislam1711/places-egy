/**
 * Number check for the Chinese and Turkish pages (14 Dec).
 *
 * Every number a /zh or /tr page shows (prices per m², yields, sizes, years,
 * phone numbers…) must also appear on the English page it is translated from.
 * A number that is only on the translation is a typo or an invented fact.
 *
 *   npx tsx script/check-intl-numbers.ts                    # local build, port 5055
 *   npx tsx script/check-intl-numbers.ts https://places-egy.com
 *
 * Reads the page as a crawler does (visible text of the served HTML, without
 * scripts, styles or JSON-LD), so it checks what Google and AI search see.
 * Listing cards are left out: their figures come from the database, not from
 * translated text. Exit code 1 if anything is flagged.
 */
import { INTL_PAGES } from "../client/src/lib/i18n";

const BASE = (process.argv[2] ?? "http://localhost:5055").replace(/\/$/, "");
const LANGS = ["zh", "tr"] as const;

function visibleText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    // Listing cards / listing links: figures from the database, not translated text.
    .replace(/<a\b[^>]*href="[^"]*\/listings\/\d+[^"]*"[\s\S]*?<\/a>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&amp;/g, "&");
}

/** Numbers as written, normalised: 1,200 / 1.200 / 1 200 → 1200; 7.5 / 7,5 → 7.5. */
// +20 106 361 8217 or 01063618217 (a phone number always starts with + or 0).
const PHONE = /\+\d{1,3}(?: ?\d){8,12}|\b0\d{9,10}\b/g;

function numbers(raw: string): Set<string> {
  // Chinese dates (2026年12月20日) keep only the year: English writes the month
  // and day as words ("20 December 2026"), compared through the year.
  const text = raw.replace(/\s+/g, " ").replace(/(\d{4})\s*年\s*\d{1,2}\s*月(?:\s*\d{1,2}\s*日)?/g, "$1");
  const out = new Set<string>();
  // Phone numbers count as one number (digits only).
  for (const m of text.match(PHONE) ?? []) {
    const digits = m.replace(/\D/g, "");
    if (digits.length >= 10) out.add(digits.replace(/^20/, "0").replace(/^0/, ""));
  }
  const rest = text.replace(PHONE, " ");
  // A number, then optionally a scale word: 万 / 亿 (Chinese), million / milyon,
  // billion / milyar. "192 万" and "EGP 1.92 million" both become 1920000.
  // "EGP 2.1M" (English price tables): M straight after the digits.
  const SCALE: Record<string, number> = { "万": 1e4, "亿": 1e8, million: 1e6, milyon: 1e6, billion: 1e9, milyar: 1e9, M: 1e6 };
  for (const m of rest.matchAll(/(\d+(?:[.,]\d{3})*(?:[.,]\d+)?)(?:\s*(万|亿|[Mm]illion|[Mm]ilyon|[Bb]illion|[Mm]ilyar)|(M)(?![a-zA-Z]))?/g)) {
    let n = m[1];
    if (/^\d{1,3}([.,]\d{3})+$/.test(n)) n = n.replace(/[.,]/g, ""); // thousands separators
    let v = Number(n.replace(",", "."));
    if (Number.isNaN(v)) continue;
    const word = m[2] ?? m[3];
    if (word) v = Math.round(v * (SCALE[word] ?? SCALE[word.toLowerCase()]));
    out.add(String(v));
  }
  return out;
}

async function get(url: string): Promise<string | null> {
  const r = await fetch(url, { headers: { "user-agent": "Googlebot" } });
  return r.ok ? r.text() : null;
}

let problems = 0;
for (const lang of LANGS) {
  for (const enPath of INTL_PAGES) {
    const [en, tr] = await Promise.all([get(`${BASE}${enPath}`), get(`${BASE}/${lang}${enPath === "/" ? "" : enPath}`)]);
    if (!en || !tr) {
      console.log(`✗ /${lang}${enPath}: page missing (${!en ? "English" : lang})`);
      problems++;
      continue;
    }
    const enNums = numbers(visibleText(en));
    // Large prices: English rounds to two figures ("EGP 12M"), a translation may
    // show the exact figure (11,900,000). Same number, so not flagged.
    const twoFigures = (v: number) => Number(v.toPrecision(2));
    const enRounded = new Set([...enNums].map((n) => String(twoFigures(Number(n)))));
    const extra = [...numbers(visibleText(tr))].filter(
      (n) => !enNums.has(n) && !(Number(n) >= 1e6 && enRounded.has(String(twoFigures(Number(n))))),
    );
    if (extra.length) {
      problems++;
      console.log(`✗ /${lang}${enPath}: not on the English page → ${extra.join(", ")}`);
    } else {
      console.log(`✓ /${lang}${enPath}`);
    }
  }
}
console.log(problems ? `\n${problems} page(s) to check` : "\nAll numbers match the English pages");
process.exit(problems ? 1 : 0);
