// GA4 event helper. Safe to call before gtag has loaded — just no-ops in that
// case (and in environments without window, e.g. SSR).
//
// Events fire even when consent is "denied" because GA4 stores them as
// consent-aware pings; they only become attributable to a user once the user
// accepts cookies via the banner.

import { currentUsdEgpRate, listingCurrency, priceInEgp } from "@/lib/currency";

type GtagFn = (...args: unknown[]) => void;

function getGtag(): GtagFn | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as unknown as { gtag?: GtagFn }).gtag;
}

// Google Ads "Contact form submit" conversion (14 Dec): AW-18434714271 is
// configured in client/index.html. Sent with every contact_form_submit (the
// contact form and the requirements form), so the forms need no extra code.
// In Google Ads, the GA4-imported contact_form_submit action should be
// Secondary, or each enquiry counts twice.
const ADS_CONVERSIONS: Record<string, string> = {
  contact_form_submit: "AW-18434714271/VfQJCJGOsskdEJ_VrdZE",
};

// Leads (the GA4 key events). In Clarity, a session with one of these is
// always kept in full ("upgrade"), so every lead's recording can be watched.
const LEAD_EVENTS = new Set([
  "whatsapp_click", "call_click", "contact_form_submit", "viewing_request_submit",
  "book_meeting_click", "concierge_submitted",
]);

type ClarityFn = (...args: unknown[]) => void;

// GA4 reads event parameters with these names as campaign data, so a button
// label sent as `source: "footer"` showed up as a traffic source and could hide
// where the visitor really came from (25 Dec). They are renamed on the way out.
const CAMPAIGN_PARAMS: Record<string, string> = {
  source: "cta_source",
  medium: "cta_medium",
  campaign: "cta_campaign",
  content: "cta_content",
  term: "cta_term",
};

export function ga4Params(params: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(params).map(([key, value]) => [CAMPAIGN_PARAMS[key] ?? key, value]),
  );
}

export function trackEvent(name: string, params: Record<string, unknown> = {}): void {
  const gtag = getGtag();
  if (typeof gtag === "function") {
    gtag("event", name, ga4Params(params));
    const sendTo = ADS_CONVERSIONS[name];
    if (sendTo) gtag("event", "conversion", { send_to: sendTo });
  }
  // Same event name in Clarity (22 Dec), so recordings, heatmaps and Clarity
  // funnels can be filtered by it ("sessions with a whatsapp_click").
  const clarity = typeof window === "undefined" ? undefined : (window as unknown as { clarity?: ClarityFn }).clarity;
  if (typeof clarity === "function") {
    clarity("event", name);
    if (LEAD_EVENTS.has(name)) clarity("upgrade", name);
  }
}

/** Marks this browser as a team member's (22 Dec): GA4 "internal" traffic, Clarity tag. */
export function markInternalTraffic(): void {
  if (typeof window === "undefined") return;
  try { localStorage.setItem("places_internal", "1"); } catch { /* private mode */ }
  getGtag()?.("set", { traffic_type: "internal" });
  (window as unknown as { clarity?: ClarityFn }).clarity?.("set", "traffic", "internal");
}

// Source labels for click events (`cta_source` in GA4) — keeps GA4 reports consistent so you can
// slice "where do calls come from" without typo'd values.
export type ContactSource =
  | "listing_modal"
  | "listing_detail"
  | "contact_page";

/**
 * Standard params for listing events. `listing_price` is the typed (indoor)
 * price in `currency`; `price_egp` is the all-in total converted to EGP so
 * values from USD and EGP listings can be compared in GA4.
 */
export function listingEventParams(listing: {
  id: unknown; title?: string | null; location?: string | null; price?: number | null;
  currency?: string | null; transaction_type?: string | null;
}): Record<string, unknown> {
  return {
    listing_id: listing.id,
    listing_title: listing.title,
    listing_location: listing.location,
    listing_price: listing.price,
    currency: listingCurrency(listing as Parameters<typeof listingCurrency>[0]),
    price_egp: priceInEgp(listing as Parameters<typeof priceInEgp>[0], currentUsdEgpRate()),
    // Some rows store "Rent" instead of "rent": one value per type in GA4.
    transaction_type: listing.transaction_type?.trim().toLowerCase() || undefined,
  };
}
