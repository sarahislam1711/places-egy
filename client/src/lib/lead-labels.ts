// Plain words for the codes stored with leads and WhatsApp / phone clicks.
// Used by the dashboard's Leads tab, the new-lead e-mail and the weekly report,
// so all three say the same thing. The database keeps the codes. Add a label
// here with every new form, button or source; an unknown code is title-cased.

/** "some_slug-here" → "Some Slug Here" */
export function humanizeSlug(slug: string): string {
  return slug
    .replace(/[-_]+/g, " ")
    .trim()
    .replace(/(^|\s)\S/g, (c) => c.toUpperCase());
}

// ── Where the visitor came from ─────────────────────────────────────────────
export const UNKNOWN_SOURCE = "Unknown";

// Checked in order against the saved source: a campaign tag ("instagram") or
// the site that linked here ("l.instagram.com").
const SOURCE_RULES: Array<[RegExp, string]> = [
  [/chatgpt|openai/, "ChatGPT"],
  [/perplexity/, "Perplexity"],
  [/gemini\.google|^gemini$|^bard/, "Gemini"],
  [/^claude(\.ai)?$|anthropic/, "Claude"],
  [/copilot/, "Microsoft Copilot"],
  [/deepseek/, "DeepSeek"],
  [/(^|\.)grok(\.com)?$/, "Grok"],
  [/^mail\.google|android\.gm$|outlook|mail\.yahoo|^e-?mail$/, "Email"],
  [/^newsletter$/, "Newsletter"],
  [/^gbp$|^maps\.google|google\.android\.apps\.maps/, "Google Business Profile"],
  [/(^|\.)google(\.|$)|googlequicksearchbox/, "Google"],
  [/(^|\.)bing(\.|$)/, "Bing"],
  [/(^|\.)yahoo(\.|$)/, "Yahoo"],
  [/duckduckgo/, "DuckDuckGo"],
  [/yandex/, "Yandex"],
  [/baidu/, "Baidu"],
  [/ecosia/, "Ecosia"],
  [/instagram|^ig$/, "Instagram"],
  [/facebook|^fb$|^fb\.|messenger/, "Facebook"],
  [/linkedin|^lnkd\.in$/, "LinkedIn"],
  [/tiktok/, "TikTok"],
  [/youtube|^youtu\.be$/, "YouTube"],
  [/^(t\.co|x\.com|x|twitter|twitter\.com)$/, "X (Twitter)"],
  [/whatsapp|^wa\.me$/, "WhatsApp"],
  [/telegram|^t\.me$/, "Telegram"],
  [/hotdesk/, "Hotdesk"],
  [/calendly/, "Calendly"],
  [/^places-egy\.com$/, "PLACES email"],
];

/** "chatgpt.com" → "ChatGPT", "google" + "cpc" → "Google Ads", nothing → "Unknown". */
export function sourceLabel(source: string | null | undefined, medium?: string | null): string {
  const s = (source ?? "").trim().toLowerCase();
  if (!s) return UNKNOWN_SOURCE;
  const m = (medium ?? "").trim().toLowerCase();
  const name = SOURCE_RULES.find(([re]) => re.test(s))?.[1];
  if (name === "Google") {
    if (/^(cpc|ppc|paid|paid_?search)$/.test(m)) return "Google Ads";
    if (/^(gbp|maps?|business_profile)$/.test(m)) return "Google Business Profile";
    if (m === "organic") return "Google search";
  }
  if (name) return name;
  // Another website: its address is the clearest name for it.
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(s)) return s;
  return MANUAL_LEAD_SOURCES.find((o) => o.value === s)?.label ?? humanizeSlug(s);
}

/** Choices in the dashboard's "Add lead" form. */
export const MANUAL_LEAD_SOURCES = [
  { value: "hotdesk", label: "Hotdesk" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "phone", label: "Phone" },
  { value: "email", label: "Email" },
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "personal_referral", label: "Recommended by someone" },
  { value: "walk_in", label: "Walk-in" },
  { value: "other", label: "Other" },
] as const;

/** leads.lead_source of a lead typed in by the team. These get no automatic e-mails. */
export const MANUAL_LEAD_FORM = "added_by_team";

// ── Which form ──────────────────────────────────────────────────────────────
const FORM_LABELS: Record<string, string> = {
  [MANUAL_LEAD_FORM]: "Added by the team",
  corner_popup: "Homepage popup",
  blog_slide_up: "Blog popup",
  footer: "Footer button",
  market_report_page: "Market report page",
  market_report_landing: "Market report page",
  concierge_widget: "Concierge chat widget",
  contact_page: "Contact page",
  contact_form: "Contact page",
  contact: "Contact page",
  viewing_request: "Viewing request (listing page)",
  listing_inquiry: "Listing inquiry form",
  price_unlock: "Price unlock (old)",
  exit_intent: "Exit-intent popup",
  favorites_email_me_now: "'Email my saved list' button",
  developer_survey_popup: "Developer survey popup (guide page)",
  developer_survey_inline: "Developer survey card (guide page)",
  office_checklist_guide: "Office checklist card (guide page)",
  // The same "Send us your requirements" form opens from many page types.
  service_page_form: "Requirements form",
  tool_office_space: "Office space calculator",
  tool_salary: "Salary calculator",
  tool_sale_tax: "Property sale tax calculator (wants to sell)",
  tool_lease_cost: "Lease cost calculator",
  tool_fit_out: "Office fit-out cost calculator",
  tool_mortgage: "Mortgage calculator",
  tool_buy_rent: "Buy or rent calculator",
  tool_yield: "Rental yield calculator",
};

export function formLabel(slug: string | null | undefined): string {
  if (!slug) return "Unknown form";
  if (FORM_LABELS[slug]) return FORM_LABELS[slug];
  const tool = slug.match(/^(tool_.+)_result$/)?.[1];
  if (tool) return `${(FORM_LABELS[tool] ?? humanizeSlug(tool)).replace(/ \(.*\)$/, "")} (to see the result)`;
  return humanizeSlug(slug);
}

const MAGNET_LABELS: Record<string, string> = {
  cairo_office_market_report_2026: "Cairo Office Market Report (2026)",
  cairo_developer_survey_2026: "Cairo Developer Price Survey (2026)",
  office_search_checklist: "Cairo Office Search Checklist",
};

export function magnetLabel(slug: string): string {
  return MAGNET_LABELS[slug] ?? humanizeSlug(slug);
}

// ── Which button ────────────────────────────────────────────────────────────
// Places on a page: buttons that open a form, and WhatsApp / phone buttons
// (`data-contact-from`).
const BUTTON_LABELS: Record<string, string> = {
  page_top: "Button at the top of the page",
  page_bottom: "Button at the bottom of the page",
  how_it_works: "\"How it works\" section",
  tenant_rep_panel: "Tenant representation panel",
  cant_find_link: "\"Can't find the right space?\" link",
  not_right_unit: "\"Not the right unit?\" button",
  like_this_office: "\"Like this office?\" panel",
  contact_card: "Contact card",
  phone_bottom_bar: "Bottom bar on phones",
  top_menu: "Top menu",
  footer: "Footer",
  map_section: "Map section",
  contact_page: "Contact page",
  listing_popup: "Listing popup",
  form_sent: "Requirements form, after sending",
  viewing_form: "Viewing form",
  tool_form: "Calculator page form",
  blog_post: "Blog post",
  saved_list: "Saved list",
  page: "Link in the page",
};

export function buttonLabel(slug: string): string {
  return BUTTON_LABELS[slug] ?? humanizeSlug(slug);
}

// ── Which page ──────────────────────────────────────────────────────────────
const PAGE_NAMES: Record<string, string> = {
  "/": "Homepage",
  "/listings": "Listings page",
  "/blog": "Blog",
  "/guides": "Guides hub",
  "/tools": "Tools hub",
  "/services": "Services page",
  "/contact": "Contact page",
  "/why-places": "Why PLACES",
  "/saved": "Saved list",
  "/resources/market-report": "Market report landing page",
};
const PAGE_GROUPS: Array<[string, string]> = [
  ["/blog/", "Blog post: "],
  ["/guides/", "Guide: "],
  ["/tools/", "Tool: "],
  ["/services/", "Service: "],
  ["/admin/", "Office type: "],
  ["/developers/", "Developer: "],
  ["/projects/", "Project: "],
];
const PAGE_LANGS: Record<string, string> = { ar: "Arabic", zh: "Chinese", tr: "Turkish" };

/** "/ar/tools/salary-calculator" → "Tool: Salary Calculator (Arabic)". Takes a path or a full address. */
export function pageLabel(pageUrl: string | null | undefined): string {
  if (!pageUrl) return "Homepage";
  let path = pageUrl.replace(/^https?:\/\/[^/]+/, "").replace(/[?#].*$/, "");
  try {
    path = decodeURIComponent(path);
  } catch {
    /* keep it as it is */
  }
  const lang = path.match(/^\/(ar|zh|tr)(?=\/|$)/)?.[1];
  if (lang) path = path.slice(lang.length + 1);
  path = path.replace(/\/+$/, "") || "/";
  const suffix = lang ? ` (${PAGE_LANGS[lang]})` : "";
  if (PAGE_NAMES[path]) return PAGE_NAMES[path] + suffix;
  const listing = path.match(/^\/listings\/(\d+)-?(.*)$/);
  if (listing) return `Listing ${listing[1]}${listing[2] ? `: ${humanizeSlug(listing[2])}` : ""}${suffix}`;
  const group = PAGE_GROUPS.find(([prefix]) => path.startsWith(prefix));
  if (group) return group[1] + humanizeSlug(path.slice(group[0].length)) + suffix;
  return humanizeSlug(path.slice(1).replace(/\//g, " · ")) + suffix;
}
