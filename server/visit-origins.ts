// Turns GA4 rows into the plain groups shown in the Monday email: where
// visitors and contacts came from, and which pages they started on.
// Pure, so it can be tested without GA4.

export type Period = "this" | "prev";

export interface SourceKey {
  channel: string; // sessionDefaultChannelGroup
  source: string; // sessionSource
  medium: string; // sessionMedium
  period: Period;
}
export interface VisitRow extends SourceKey {
  sessions: number;
}
export interface ContactRow extends SourceKey {
  event: string;
  count: number;
}

export interface Contacts {
  whatsapp: number;
  calls: number;
  /** Contact, viewing and pop-up forms, and "book a meeting" clicks. */
  forms: number;
}

export interface VisitOrigin extends Contacts {
  group: string;
  sessions: number;
  prevSessions: number;
  /** This week's sources inside the group, biggest first, e.g. ChatGPT 8. */
  detail: Array<{ name: string; sessions: number }>;
}

export interface PageGroup {
  group: string;
  sessions: number;
  contacts: number;
}

/** GA4 events that mean "someone got in touch", by the column they count in. */
export const CONTACT_EVENTS: Record<string, keyof Contacts> = {
  whatsapp_click: "whatsapp",
  call_click: "calls",
  contact_form_submit: "forms",
  viewing_request_submit: "forms",
  concierge_submitted: "forms",
  book_meeting_click: "forms",
};

const AI_TOOLS: Array<[RegExp, string]> = [
  [/chatgpt|openai/i, "ChatGPT"],
  [/perplexity/i, "Perplexity"],
  [/claude\.ai|anthropic/i, "Claude"],
  [/gemini|bard\.google/i, "Gemini"],
  [/copilot/i, "Copilot"],
  [/deepseek/i, "DeepSeek"],
  [/grok/i, "Grok"],
];

const SITES: Array<[RegExp, string]> = [
  [/google/i, "Google"],
  [/bing/i, "Bing"],
  [/yahoo/i, "Yahoo"],
  [/duckduckgo/i, "DuckDuckGo"],
  [/yandex/i, "Yandex"],
  [/baidu/i, "Baidu"],
  [/instagram|^ig$/i, "Instagram"],
  [/facebook|^fb$/i, "Facebook"],
  [/linkedin|lnkd/i, "LinkedIn"],
  [/tiktok/i, "TikTok"],
  [/youtube/i, "YouTube"],
  [/(^|\.)wl\.co$/i, "WhatsApp"], // WhatsApp's own link redirect
];

const nameFrom = (list: Array<[RegExp, string]>, source: string) => list.find(([re]) => re.test(source))?.[1];

const AI = "AI assistants";
// One row for both (user, 27 Dec): Direct is listed next to Google, Bing, Yahoo.
const SEARCH = "Google, other search and direct";
const DIRECT = "Direct";
const isDirect = (channel: string) => channel === "Direct" || channel === "Unassigned";

function classify(r: SourceKey): { group: string; name: string | null } {
  const ai = nameFrom(AI_TOOLS, r.source);
  if (ai || r.channel === "AI Assistant" || r.medium === "ai-assistant") return { group: AI, name: ai ?? r.source };
  const name = nameFrom(SITES, r.source) ?? r.source;
  if (r.channel === "Organic Search") return { group: SEARCH, name };
  if (/^(Paid|Display|Cross-network)/.test(r.channel)) return { group: "Paid ads", name };
  if (/^Organic (Social|Video)$/.test(r.channel)) return { group: "Social media", name };
  if (r.channel === "Referral") return { group: "Links on other websites", name };
  if (r.channel === "Email") return { group: "Email", name: null };
  if (isDirect(r.channel)) return { group: SEARCH, name: DIRECT };
  return { group: "Other", name };
}

const SOCIAL = /instagram|^ig$|facebook|^fb$|linkedin|lnkd|tiktok|youtu|(^|\.)x\.com$|^t\.co$|twitter/i;

/** A row of the contact_clicks table in the shape GA4 rows have. */
export function clickToContact(c: { kind: string; utm_source: string | null; utm_medium: string | null }, period: Period): ContactRow {
  const source = c.utm_source ?? "";
  const medium = (c.utm_medium ?? "").toLowerCase();
  const channel = !source
    ? "Direct"
    : /^(cpc|ppc|paid|paid_?search|paid_?social)$/.test(medium)
      ? "Paid Search"
      : medium === "organic"
        ? "Organic Search"
        : medium === "email" || /^mail\./.test(source)
          ? "Email"
          : SOCIAL.test(source)
            ? "Organic Social"
            : "Referral";
  return { channel, source, medium, period, event: c.kind === "call" ? "call_click" : "whatsapp_click", count: 1 };
}

/** Swaps GA4's WhatsApp and call clicks of the given periods for our own count, which covers every link. */
export function ownClicksOver(ga4: ContactRow[], clicks: ContactRow[], periods: Period[]): ContactRow[] {
  const replaced = (r: ContactRow) => periods.includes(r.period) && (r.event === "whatsapp_click" || r.event === "call_click");
  return [...ga4.filter((r) => !replaced(r)), ...clicks.filter((r) => periods.includes(r.period))];
}

export const contactsOf = (c: Contacts) => c.whatsapp + c.calls + c.forms;

/** Search and AI always come first, even at zero. */
export function groupVisitOrigins(visits: VisitRow[], contacts: ContactRow[]): VisitOrigin[] {
  const groups = new Map<string, VisitOrigin>();
  const get = (group: string) => {
    let g = groups.get(group);
    if (!g) groups.set(group, (g = { group, sessions: 0, prevSessions: 0, whatsapp: 0, calls: 0, forms: 0, detail: [] }));
    return g;
  };
  get(SEARCH);
  get(AI);
  for (const r of visits) {
    const { group, name } = classify(r);
    const g = get(group);
    if (r.period === "prev") {
      g.prevSessions += r.sessions;
      continue;
    }
    g.sessions += r.sessions;
    if (!name || !r.sessions) continue;
    const d = g.detail.find((x) => x.name === name);
    if (d) d.sessions += r.sessions;
    else g.detail.push({ name, sessions: r.sessions });
  }
  for (const r of contacts) {
    const column = CONTACT_EVENTS[r.event];
    if (column && r.period === "this") get(classify(r).group)[column] += r.count;
  }
  const rank = (g: VisitOrigin) => (g.group === SEARCH ? 0 : g.group === AI ? 1 : 2);
  const out = [...groups.values()].sort((a, b) => rank(a) - rank(b) || contactsOf(b) - contactsOf(a) || b.sessions - a.sessions);
  const last = (d: { name: string }) => Number(d.name === DIRECT); // after the search engines
  for (const g of out) g.detail.sort((a, b) => last(a) - last(b) || b.sessions - a.sessions);
  return out;
}

/** This week's contacts whose source is direct or unknown. */
export function countDirectContacts(contacts: ContactRow[]): number {
  return contactsOf(sumContacts(contacts.filter((r) => isDirect(r.channel) && classify(r).name === DIRECT), "this"));
}

export function sumContacts(contacts: ContactRow[], period: Period): Contacts {
  const total: Contacts = { whatsapp: 0, calls: 0, forms: 0 };
  for (const r of contacts) {
    const column = CONTACT_EVENTS[r.event];
    if (column && r.period === period) total[column] += r.count;
  }
  return total;
}

const PAGE_GROUPS: Array<[RegExp, string]> = [
  [/^\/?$/, "Homepage"],
  [/^\/(listings|saved)(\/|$)/, "Office listings"],
  [/^\/(guides|blog|resources|faqs?|glossary)(\/|$)/, "Guides and blog"],
  [/^\/tools(\/|$)/, "Free tools"],
  [/^\/(developers|projects)(\/|$)/, "Developer and project pages"],
  [/^\/(rent|buy|income-property|locations|admin)(\/|$)/, "Area and office type pages"],
  [/^\/(services|contact|why-places)(\/|$)/, "Services and contact"],
];

/** Groups first pages of visits, all languages together. */
export function groupPages(rows: Array<{ path: string; sessions: number; contacts: number }>): PageGroup[] {
  const groups = new Map<string, PageGroup>();
  for (const r of rows) {
    // "(not set)" is a visit with no recorded page; /dashboard is our own team.
    if (!r.path.startsWith("/") || r.path.startsWith("/dashboard")) continue;
    const path = r.path.split("?")[0].replace(/^\/(ar|zh|tr)(?=\/|$)/, "") || "/";
    const group = PAGE_GROUPS.find(([re]) => re.test(path))?.[1] ?? "Other pages";
    const g = groups.get(group) ?? { group, sessions: 0, contacts: 0 };
    g.sessions += r.sessions;
    g.contacts += r.contacts;
    groups.set(group, g);
  }
  return [...groups.values()].sort((a, b) => b.contacts - a.contacts || b.sessions - a.sessions);
}
