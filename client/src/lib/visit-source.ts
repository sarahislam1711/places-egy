// Where this visit came from: the campaign tags in the first URL, or else the
// site that linked here (document.referrer). Read once, when the page loads
// (main.tsx), because the tags are gone from the address by the time a visitor
// reaches a form. Sent only with a form or a WhatsApp / phone click.
//
// Links inside blog posts reload the whole page, so the answer is also kept in
// sessionStorage until the tab closes, unless the visitor declined analytics.

export interface VisitSource {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
}

const KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
const STORAGE_KEY = "places_visit_source";

const SEARCH_HOST = /(^|\.)(google|bing|yahoo|duckduckgo|yandex|ecosia|baidu)\.[a-z.]+$/;
// Google hosts that are not Google search.
const NOT_SEARCH = /^(gemini|mail|docs|classroom|chat|meet|calendar|drive|maps)\.google\./;

/** Pure version, for the page load and the tests. null = the browser gave no clue. */
export function detectVisitSource(search: string, referrer: string, ownHost: string): VisitSource | null {
  const params = new URLSearchParams(search);
  const out: VisitSource = {};
  for (const k of KEYS) {
    const v = params.get(k)?.trim();
    if (v) out[k] = v.slice(0, 80);
  }
  if (out.utm_source) return out;
  // Google Ads adds gclid (or gbraid / wbraid) by itself. Only the fact is kept, not the id.
  if (["gclid", "gbraid", "wbraid"].some((k) => params.has(k))) {
    return { ...out, utm_source: "google", utm_medium: "cpc" };
  }
  let host = "";
  try {
    host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    /* no referrer */
  }
  const own = ownHost.toLowerCase().replace(/^www\./, "");
  if (host && host !== own) {
    const app = referrer.startsWith("android-app:");
    const search = app ? /googlequicksearchbox/.test(host) : SEARCH_HOST.test(host) && !NOT_SEARCH.test(host);
    return { ...out, utm_source: host.slice(0, 80), utm_medium: out.utm_medium ?? (search ? "organic" : "referral") };
  }
  return Object.keys(out).length ? out : null;
}

function readVisit(): VisitSource {
  if (typeof window === "undefined") return {};
  const found = detectVisitSource(window.location.search, document.referrer, window.location.hostname);
  if (!(window as unknown as { __analyticsAllowed?: boolean }).__analyticsAllowed) return found ?? {};
  try {
    if (found) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(found));
      return found;
    }
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "{}") as VisitSource;
  } catch {
    return found ?? {};
  }
}

const visit = readVisit();

export function visitSource(): VisitSource {
  return { ...visit };
}
