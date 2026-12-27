// WhatsApp and phone clicks for the dashboard's Leads tab: which button, on
// which page, and where the visit came from. No name, number or visitor id.
// One listener for the whole site, so a new button is counted without extra
// code; give its section `data-contact-from="…"` to name it (labels in
// lead-labels.ts). Team visits, bots and visitors who declined analytics are
// left out.
import { visitSource } from "./visit-source";

const PLACES_NUMBER = "1063618217";

/** "whatsapp" or "call" for a link to the PLACES number, else null (e.g. "share on WhatsApp"). */
export function contactKind(href: string): "whatsapp" | "call" | null {
  const target = href.split("?")[0].replace(/[\s-]/g, "");
  if (!target.endsWith(PLACES_NUMBER)) return null;
  if (/^https?:\/\/wa\.me\//.test(target)) return "whatsapp";
  return target.startsWith("tel:") ? "call" : null;
}

type Flags = { __noAnalytics?: boolean; __internalTraffic?: boolean; __analyticsAllowed?: boolean };

let last = { key: "", at: 0 };

export function recordContactClick(e: MouseEvent): void {
  const link = (e.target as Element | null)?.closest?.("a");
  const kind = link && contactKind(link.href);
  if (!link || !kind) return;
  const flags = window as unknown as Flags;
  const path = window.location.pathname;
  if (flags.__noAnalytics || flags.__internalTraffic || !flags.__analyticsAllowed || path.startsWith("/dashboard")) return;

  const button =
    link.closest("[data-contact-from]")?.getAttribute("data-contact-from") ??
    (link.closest("footer") ? "footer" : link.closest("header, nav") ? "top_menu" : "page");
  // A double tap is one click.
  const key = `${kind} ${button} ${path}`;
  if (last.key === key && Date.now() - last.at < 3000) return;
  last = { key, at: Date.now() };

  const { utm_source, utm_medium, utm_campaign } = visitSource();
  const body = JSON.stringify({ kind, button, page_url: path.slice(0, 500), utm_source, utm_medium, utm_campaign });
  // keepalive: the request survives the jump to WhatsApp or the phone app.
  void fetch("/api/contact-clicks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
}
