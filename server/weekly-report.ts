import type { Request, Response } from "express";
import { supabaseAdmin } from "./supabase";
import { sendMail } from "./mailer";
import { fetchGa4WeeklyTraffic, type GA4WeeklyTraffic, type OwnClicks, type WebsiteResults } from "./ga4-client";
import { clickToContact, contactsOf } from "./visit-origins";
import { workBetween, type WorkEntry } from "./work-log";
import { listingIssues, type CheckableListing } from "../client/src/lib/listing-checks";
import { formLabel, sourceLabel } from "../client/src/lib/lead-labels";
import { checkCrawlerView, MIN_CRAWLER_WORDS, type CrawlerViewResult } from "./crawler-check";

// Monday-morning email report. Weekly to admin@, and every second Monday, over
// both weeks, to WHO_GETS_TWO_WEEKS below (user, 27 Dec 2026).
//
// Fired by an external cron (cron-job.org, same shared secret as the other
// crons) every Monday at 09:00 Cairo time. The endpoint queries Supabase
// directly for the last-7-days vs previous-7-days snapshot, formats the
// numbers into a branded email, and sends to admin@places-egy.com.
//
// The email answers one question first: what did the website bring in?
//   1. WhatsApp clicks, call clicks and forms (GA4), and new leads (Supabase)
//   2. Where those people came from: Google, AI assistants, social, direct
//   3. Which kind of page they started on
//   4. Work done on the website that week (server/work-log.ts)
//   5. Visits per day, leads by form, hot leads to follow up
//   6. Website health: listing data, crawler view, language pairs
// If GA4 is not configured or fails, 1 to 3 shrink to the leads and the rest ships.

/** 7 = the weekly email, 14 = the two-week email. "Week" in the field names below means this period. */
export type ReportDays = 7 | 14;

export interface WeeklyMetrics {
  days: ReportDays;
  leadsThisWeek: number;
  leadsPrevWeek: number;
  leadsDeltaPct: number | null; // null if prev = 0 (can't divide)
  topSource: { name: string; count: number } | null;
  topPage: { path: string; count: number } | null;
  contactedThisWeek: number;
  hotLeads: Array<{
    name: string;
    email: string | null;
    phone: string | null;
    source: string;
    listing_id: number | null;
    created_at: string;
  }>;
  // Top 5 lead sources with counts — powers the "Leads by source" bar chart
  // in the email. Same source labeling as the topSource single-value field.
  leadsBySource: Array<{ name: string; value: number }>;
  weekStart: string; // YYYY-MM-DD
  weekEnd: string; // YYYY-MM-DD
  // Traffic block from GA4 — null if the service account isn't configured
  // yet OR the fetch failed. Report still ships in that case, just
  // without the traffic KPIs.
  ga4: GA4WeeklyTraffic | null;
  // Published listings whose data contradicts itself (client/src/lib/listing-checks.ts).
  // "mustFix" = values the admin form would refuse to save (e.g. a USD price
  // saved as EGP); "toCheck" = warnings.
  listingIssues: { mustFix: number; toCheck: number; top: Array<{ id: number; title: string; rule: string; mustFix: boolean }> } | null;
  // Pages that show crawlers (AI bots, Google's first pass) almost no text.
  crawlerView: CrawlerViewResult | null;
  /** Work that went live this week (server/work-log.ts). */
  work: WorkEntry[];
}

type LeadOrigin = { utm_source: string | null; utm_medium: string | null; lead_source: string };
/** "ChatGPT", or the form's name when the source is unknown. */
const leadOrigin = (l: LeadOrigin) => (l.utm_source ? sourceLabel(l.utm_source, l.utm_medium) : formLabel(l.lead_source));

// contact_clicks records every WhatsApp and phone link since 27 Dec 2026, 14:45.
const CLICKS_FIRST_FULL_DAY = "2026-12-28";

/** Midnight in Cairo at the start of that day (YYYY-MM-DD), winter or summer time. */
export function cairoMidnight(day: string): Date {
  const utc = new Date(`${day}T00:00:00Z`);
  const local = Date.parse(`${utc.toLocaleString("en-US", { timeZone: "Africa/Cairo" })} UTC`);
  return new Date(utc.getTime() - (local - utc.getTime()));
}

// Same whole days as the GA4 numbers. Periods the table does not cover in full
// stay on GA4, and so does everything if the read fails.
async function fetchOwnClicks(days: ReportDays, now: Date): Promise<OwnClicks> {
  const none: OwnClicks = { rows: [], periods: [] };
  const day = (back: number) => new Date(now.getTime() - back * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
  const [start, prevStart] = [day(days), day(2 * days)];
  if (!supabaseAdmin || start < CLICKS_FIRST_FULL_DAY) return none;
  const prevCovered = prevStart >= CLICKS_FIRST_FULL_DAY;
  const thisFrom = cairoMidnight(start);
  const rows: OwnClicks["rows"] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabaseAdmin
      .from("contact_clicks")
      .select("kind,utm_source,utm_medium,created_at")
      .gte("created_at", cairoMidnight(prevCovered ? prevStart : start).toISOString())
      .lt("created_at", cairoMidnight(day(0)).toISOString())
      .order("id")
      .range(from, from + 999);
    if (error) {
      console.warn("[weekly-report] contact_clicks failed, using GA4 clicks:", error.message);
      return none;
    }
    rows.push(...(data ?? []).map((c) => clickToContact(c, new Date(c.created_at) >= thisFrom ? "this" : "prev")));
    if (!data || data.length < 1000) break;
  }
  return { rows, periods: prevCovered ? ["this", "prev"] : ["this"] };
}

type SiteChecks = Pick<WeeklyMetrics, "listingIssues" | "crawlerView">;

async function fetchMetrics(days: ReportDays, checks: SiteChecks): Promise<WeeklyMetrics> {
  if (!supabaseAdmin) {
    throw new Error("Supabase not configured");
  }

  const now = new Date();
  const weekStart = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  const weekEnd = now;
  const prevWeekStart = new Date(now.getTime() - 2 * days * 24 * 60 * 60 * 1000);
  const prevWeekEnd = weekStart;

  // ── Leads this week + previous week ─────────────────────────────────────
  const { data: leadsThisWeek } = await supabaseAdmin
    .from("leads")
    .select("id,name,email,phone,lead_source,utm_source,utm_medium,page_url,listing_id,created_at,magnet")
    .gte("created_at", weekStart.toISOString())
    .lt("created_at", weekEnd.toISOString())
    .order("created_at", { ascending: false });

  const { data: leadsPrevWeek } = await supabaseAdmin
    .from("leads")
    .select("id")
    .gte("created_at", prevWeekStart.toISOString())
    .lt("created_at", prevWeekEnd.toISOString());

  const thisCount = leadsThisWeek?.length ?? 0;
  const prevCount = leadsPrevWeek?.length ?? 0;
  const deltaPct = prevCount === 0 ? null : Math.round(((thisCount - prevCount) / prevCount) * 100);

  // ── Top source (where they came from if known, else which form) ─────────────────
  const sourceCounts = new Map<string, number>();
  for (const l of leadsThisWeek ?? []) {
    const key = leadOrigin(l as unknown as LeadOrigin);
    sourceCounts.set(key, (sourceCounts.get(key) ?? 0) + 1);
  }
  const sortedSources = [...sourceCounts.entries()].sort((a, b) => b[1] - a[1]);
  const topSourceEntry = sortedSources[0];
  const topSource = topSourceEntry ? { name: topSourceEntry[0], count: topSourceEntry[1] } : null;
  const leadsBySource = sortedSources.slice(0, 5).map(([name, value]) => ({ name, value }));

  // ── Top page (by page_url) ──────────────────────────────────────────────
  const pageCounts = new Map<string, number>();
  for (const l of leadsThisWeek ?? []) {
    const raw = l.page_url as string | null;
    if (!raw) continue;
    // Strip origin + query so we group by pathname only. Falls back to raw
    // if URL parsing throws (malformed page_urls).
    let path: string;
    try {
      path = new URL(raw).pathname;
    } catch {
      path = raw;
    }
    pageCounts.set(path, (pageCounts.get(path) ?? 0) + 1);
  }
  const topPageEntry = [...pageCounts.entries()].sort((a, b) => b[1] - a[1])[0];
  const topPage = topPageEntry ? { path: topPageEntry[0], count: topPageEntry[1] } : null;

  // ── Contacted leads this week (status='contacted' in admin dashboard) ───
  // Counts leads that were CREATED this week AND have been marked as
  // "contacted" (or beyond) in the admin dashboard — a follow-up signal
  // showing how many of this week's leads have actually been actioned.
  const { data: contactedThisWeek } = await supabaseAdmin
    .from("leads")
    .select("id")
    .in("status", ["contacted", "qualified", "won"])
    .gte("created_at", weekStart.toISOString())
    .lt("created_at", weekEnd.toISOString());

  // ── Hot leads: top 3 by "warm signal" this week ─────────────────────────
  // Simple heuristic: viewing requests (someone asked to see a specific
  // unit) and magnet leads (market_report, developer_survey; price_unlock
  // before the price gate was removed on 2026-10-28) are hotter than plain
  // contact-form leads because they explicitly asked for something. So are
  // service-page requirements forms (a company sent its office brief: rent /
  // buy / invest, areas, size). Then by created_at desc.
  const HOT_SOURCES = new Set(["viewing_request", "service_page_form"]);
  const HOT_MAGNETS = new Set([
    "price_unlock",
    "cairo_office_market_report_2026",
    "developer_survey",
  ]);
  type LeadRow = {
    name: string;
    email: string | null;
    phone: string | null;
    lead_source: string;
    utm_source: string | null;
    utm_medium: string | null;
    listing_id: number | null;
    created_at: string;
    magnet: string | null;
  };
  const hotLeads = (leadsThisWeek ?? [])
    .map((l) => l as unknown as LeadRow)
    .sort((a, b) => {
      const hot = (l: LeadRow) => HOT_SOURCES.has(l.lead_source) || (!!l.magnet && HOT_MAGNETS.has(l.magnet));
      const aHot = hot(a) ? 1 : 0;
      const bHot = hot(b) ? 1 : 0;
      if (aHot !== bHot) return bHot - aHot;
      return b.created_at.localeCompare(a.created_at);
    })
    .slice(0, 3)
    .map((l) => ({
      name: l.name,
      email: l.email,
      phone: l.phone,
      source: leadOrigin(l),
      listing_id: l.listing_id,
      created_at: l.created_at,
    }));

  const ga4 = await fetchGa4WeeklyTraffic(days, await fetchOwnClicks(days, now)); // null on failure

  return {
    days,
    leadsThisWeek: thisCount,
    leadsPrevWeek: prevCount,
    leadsDeltaPct: deltaPct,
    topSource,
    topPage,
    contactedThisWeek: contactedThisWeek?.length ?? 0,
    hotLeads,
    leadsBySource,
    weekStart: weekStart.toISOString().split("T")[0],
    weekEnd: weekEnd.toISOString().split("T")[0],
    ga4,
    ...checks,
    work: workBetween(weekStart.toISOString().split("T")[0], weekEnd.toISOString().split("T")[0]),
  };
}

// Data-quality pass over published listings. Never fails the report.
async function fetchListingIssues(): Promise<WeeklyMetrics["listingIssues"]> {
  if (!supabaseAdmin) return null;
  try {
    const rows: Array<CheckableListing & { id: number; title: string }> = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabaseAdmin
        .from("listings")
        .select(
          "id,title,description,area_sqm,furnishing,maintenance_status,maintenance_fees,currency,price,transaction_type," +
            "price_per_meter,outdoor_area_sqm,outdoor_price_per_meter,outdoor_area_type,price_is_lump_sum",
        )
        .eq("is_test", false)
        .eq("property_type", "admin")
        .order("id", { ascending: false })
        .range(from, from + 999);
      if (error) throw error;
      rows.push(...((data ?? []) as unknown as Array<CheckableListing & { id: number; title: string }>));
      if (!data || data.length < 1000) break;
    }
    let mustFix = 0;
    let toCheck = 0;
    const top: Array<{ id: number; title: string; rule: string; mustFix: boolean }> = [];
    for (const l of rows) {
      // "info" items (e.g. a quoted outdoor rate) were confirmed in the form.
      const found = listingIssues(l).filter((i) => i.severity !== "info");
      const block = found.find((i) => i.severity === "block");
      if (block) mustFix++;
      else if (found.length) toCheck++;
      const first = block ?? found[0];
      if (first) top.push({ id: l.id, title: l.title, rule: first.rule, mustFix: !!block });
    }
    top.sort((a, b) => Number(b.mustFix) - Number(a.mustFix) || b.id - a.id);
    return { mustFix, toCheck, top: top.slice(0, 15) };
  } catch (err) {
    console.warn("[weekly-report] listing check failed:", (err as Error).message);
    return null;
  }
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    month: "short",
    day: "numeric",
  });
}

// Charts are rendered as HTML tables + colored <div>s, NOT inline SVG.
// Gmail (both web + mobile) strips <svg> from email bodies, which was
// leaving the report with labeled-but-empty chart cards. HTML tables +
// background-color divs render identically in Gmail, Apple Mail, and
// Outlook web with zero external image requests.

// Grouped-bar chart for the daily-sessions comparison. Each day column
// has two skinny bars side by side: red = this week, light gray =
// previous week. Mirrors the "Last 7 days vs Previous period" comparison
// on the GA4 home dashboard, but rendered as pure HTML/CSS so Gmail
// won't strip it.
function renderSessionsLineChart(
  daily: Array<{ date: string; sessions: number }>,
  prevDaily: Array<{ date: string; sessions: number }> = [],
): string {
  if (daily.length === 0) return "";
  // Scale to the tallest bar across BOTH series so the comparison is honest.
  const allValues = [
    ...daily.map((d) => d.sessions),
    ...prevDaily.map((d) => d.sessions),
  ];
  const max = Math.max(...allValues, 1);
  const CHART_H = 110;
  const wide = daily.length <= 7; // 14 days need thinner bars to fit a phone
  const cells = daily
    .map((d, i) => {
      const dayLabel = new Date(d.date).toLocaleDateString("en-US", { weekday: wide ? "short" : "narrow" });
      const prev = prevDaily[i]?.sessions ?? 0;
      const currH = Math.max(Math.round((d.sessions / max) * CHART_H), d.sessions > 0 ? 3 : 0);
      const prevH = Math.max(Math.round((prev / max) * CHART_H), prev > 0 ? 3 : 0);
      return `
        <td valign="bottom" align="center" style="padding:0 ${wide ? 3 : 0}px; vertical-align:bottom;">
          <div style="font-size:${wide ? 11 : 10}px; font-weight:700; color:#171717; margin-bottom:4px; line-height:1;">${d.sessions}</div>
          <table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto;">
            <tr>
              <td valign="bottom" style="padding:0 1px; vertical-align:bottom; height:${CHART_H}px;">
                <div style="width:${wide ? 14 : 7}px; height:${currH}px; background:#E11D48; border-radius:3px 3px 0 0;"></div>
              </td>
              <td valign="bottom" style="padding:0 1px; vertical-align:bottom; height:${CHART_H}px;">
                <div style="width:${wide ? 14 : 7}px; height:${prevH}px; background:#CBD5E1; border-radius:3px 3px 0 0;"></div>
              </td>
            </tr>
          </table>
          <div style="font-size:10px; color:#94A3B8; margin-top:6px; text-transform:uppercase; letter-spacing:${wide ? "0.5px" : "0"};">${dayLabel}</div>
        </td>
      `;
    })
    .join("");
  // Simple legend row below the chart so recipients know which bar is which.
  const legend = `
    <table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:8px auto 0;">
      <tr>
        <td style="padding:0 8px; vertical-align:middle;">
          <span style="display:inline-block; width:10px; height:10px; background:#E11D48; border-radius:2px; vertical-align:middle;"></span>
          <span style="font-size:11px; color:#475569; margin-left:6px; vertical-align:middle;">${wide ? "This week" : "Last 2 weeks"}</span>
        </td>
        <td style="padding:0 8px; vertical-align:middle;">
          <span style="display:inline-block; width:10px; height:10px; background:#CBD5E1; border-radius:2px; vertical-align:middle;"></span>
          <span style="font-size:11px; color:#475569; margin-left:6px; vertical-align:middle;">${wide ? "Previous week" : "2 weeks before"}</span>
        </td>
      </tr>
    </table>
  `;
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="table-layout:fixed;">
      <tr>${cells}</tr>
    </table>
    ${legend}
  `;
}

// Horizontal bar chart — one row per series. Rendered as a 3-column
// table: [label] [bar] [value]. The bar itself is a colored <div>
// inside a light-gray track <div>, width set as inline percentage.
function renderHorizontalBars(
  data: Array<{ name: string; value: number }>,
  opts: { color?: string } = {},
): string {
  if (data.length === 0) return "";
  const color = opts.color ?? "#E11D48";
  const max = Math.max(...data.map((d) => d.value), 1);
  const rows = data
    .map((d) => {
      const widthPct = Math.max((d.value / max) * 100, d.value > 0 ? 2 : 0);
      return `
        <tr>
          <td style="padding:6px 12px 6px 0; font-size:12px; color:#475569; white-space:nowrap; vertical-align:middle; width:130px;">
            ${escapeHtml(d.name)}
          </td>
          <td style="padding:6px 0; vertical-align:middle;">
            <div style="background:#F1F5F9; border-radius:4px; height:14px; overflow:hidden;">
              <div style="background:${color}; width:${widthPct}%; height:14px; border-radius:4px;"></div>
            </div>
          </td>
          <td style="padding:6px 0 6px 8px; font-size:12px; font-weight:700; color:#171717; text-align:right; white-space:nowrap; vertical-align:middle; width:60px;">
            ${d.value.toLocaleString()}
          </td>
        </tr>
      `;
    })
    .join("");
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
      ${rows}
    </table>
  `;
}

const CARD_TITLE =
  "margin:0 0 12px 0; font-size:10px; font-weight:700; color:#E11D48; text-transform:uppercase; letter-spacing:2px;";

// The day GA4 stopped counting robots and visitors who never touch the page.
const COUNTING_CHANGED = "2026-12-23";

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString()} ${n === 1 ? one : many}`;

const period = (m: Pick<WeeklyMetrics, "days">) =>
  m.days === 14 ? { current: "in the last 2 weeks", before: "the 2 weeks before" } : { current: "this week", before: "last week" };

function renderSummary(m: WeeklyMetrics): string {
  const strong = (text: string) => `<strong style="color:#171717;">${text}</strong>`;
  const r = m.ga4?.results;
  if (!r) return `The website brought ${strong(plural(m.leadsThisWeek, "new lead"))} ${period(m).current}.`;
  const c = r.contacts;
  const total = contactsOf(c);
  if (total === 0) return `No WhatsApp clicks, call clicks or forms were recorded on the website ${period(m).current}.`;
  const found = total - r.directContacts;
  const parts = [
    c.whatsapp ? plural(c.whatsapp, "WhatsApp click") : "",
    c.calls ? plural(c.calls, "call click") : "",
    c.forms ? plural(c.forms, "form or meeting request", "forms or meeting requests") : "",
  ].filter(Boolean);
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}` : parts[0];
  return (
    `The website brought ${strong(list)} ${period(m).current}. ` +
    (found > 0
      ? `${strong(`${found} of ${total}`)} came through search, AI assistants, social media, ads or links on other sites.`
      : `The source of all of them is direct or unknown.`)
  );
}

function renderResults(m: WeeklyMetrics, kpiCell: (label: string, value: string | number, extra?: string) => string): string {
  const leads = kpiCell(
    "New leads",
    m.leadsThisWeek,
    `${m.leadsPrevWeek} ${period(m).before}<br/>${m.contactedThisWeek} contacted`,
  );
  const r = m.ga4?.results;
  if (!m.ga4 || !r) {
    return `<table role="presentation" cellpadding="0" cellspacing="6" width="100%" style="margin-bottom:24px;"><tr>${leads}</tr></table>`;
  }
  const row = `<table role="presentation" cellpadding="0" cellspacing="6" width="100%" style="margin-bottom:24px;">
      <tr>
        ${kpiCell("WhatsApp clicks", r.contacts.whatsapp, `${r.prevContacts.whatsapp} ${period(m).before}`)}
        ${kpiCell("Call clicks", r.contacts.calls, `${r.prevContacts.calls} ${period(m).before}`)}
        ${leads}
        ${kpiCell("Visits", m.ga4.sessions.toLocaleString(), `${m.ga4.prevSessions.toLocaleString()} ${period(m).before}`)}
      </tr>
    </table>`;
  return row + renderOrigins(r) + renderPages(r);
}

const th = (text: string, first = false) =>
  `<th style="padding:0 0 8px ${first ? 0 : 10}px; font-size:11px; font-weight:600; color:#64748B; text-align:${first ? "left" : "right"}; vertical-align:bottom;">${text}</th>`;
const nameCell = (name: string, detail = "") =>
  `<td style="padding:10px 0; border-top:1px solid #F1ECE4; font-size:14px; font-weight:600; color:#171717; vertical-align:top;">${escapeHtml(name)}${
    detail ? `<div style="margin-top:2px; font-size:12px; font-weight:400; color:#64748B;">${detail}</div>` : ""
  }</td>`;
const numberCell = (n: number) =>
  `<td style="padding:10px 0 10px 10px; border-top:1px solid #F1ECE4; font-size:14px; ${n > 0 ? "font-weight:700; color:#171717;" : "color:#64748B;"} text-align:right; vertical-align:top;">${n.toLocaleString()}</td>`;
const tableCard = (title: string, head: string, rows: string, note: string) =>
  `<div style="margin-bottom:24px; padding:16px; background:#ffffff; border:1px solid #EAE4DA; border-radius:12px;">
      <p style="${CARD_TITLE}">${title}</p>
      <table cellpadding="0" cellspacing="0" width="100%"><tr>${head}</tr>${rows}</table>
      <p style="margin:12px 0 0 0; font-size:12px; color:#64748B;">${note}</p>
    </div>`;

// Google, AI assistants, social, direct: visits and contacts side by side.
function renderOrigins({ origins, ownClicks }: WebsiteResults): string {
  const rows = origins
    .filter((o, i) => i < 2 || o.sessions > 0 || contactsOf(o) > 0) // search and AI stay, even at zero
    .map((o) => {
      const names = o.detail.slice(0, 5).map((d) => `${escapeHtml(d.name)} ${d.sessions.toLocaleString()}`);
      const rest = o.detail.slice(5).reduce((t, d) => t + d.sessions, 0);
      if (rest > 0) names.push(`others ${rest.toLocaleString()}`);
      return `<tr>${nameCell(o.group, names.join(" · "))}${[o.sessions, o.whatsapp, o.calls, o.forms].map(numberCell).join("")}</tr>`;
    })
    .join("");
  return tableCard(
    "Where they came from",
    th("Source", true) + th("Visits") + th("WhatsApp") + th("Calls") + th("Forms"),
    rows,
    "Direct means the visitor typed the address, used a saved link, or came from an app that hides where they were. Calls and messages made without the website are not in this table" +
      (ownClicks.length === 0
        ? ", and clicks on the WhatsApp and phone links in the footer and on service pages are not counted yet."
        : ownClicks.includes("prev")
          ? "."
          : ". This is the first email that counts every WhatsApp and phone link on the site, so these clicks can't be compared with the period before."),
  );
}

// Which part of the site people landed on first.
function renderPages({ pages, ownClicks }: WebsiteResults): string {
  if (pages.length === 0) return "";
  return tableCard(
    "Pages that brought them in",
    th("First page of the visit", true) + th("Visits") + th("Contacts"),
    pages.map((p) => `<tr>${nameCell(p.group)}${numberCell(p.sessions)}${numberCell(p.contacts)}</tr>`).join(""),
    "Contacts are WhatsApp clicks, call clicks, forms and meeting requests, English and Arabic pages together." +
      (ownClicks.length ? " Google Analytics counts these, and it misses a few links, so they can add up to less than the table above." : ""),
  );
}

function renderWork(m: WeeklyMetrics): string {
  const { work } = m;
  if (work.length === 0) return "";
  return `<!-- Work done -->
    <div style="margin-bottom:24px; padding:16px; background:#F8F5F1; border-radius:12px;">
      <p style="${CARD_TITLE}">Work done on the website ${period(m).current}</p>
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
        ${work
          .map(
            (w) => `<tr>
          <td style="padding:5px 12px 5px 0; font-size:12px; color:#64748B; white-space:nowrap; vertical-align:top;">${fmtDate(w.date)}</td>
          <td width="100%" style="padding:5px 0; font-size:14px; line-height:1.4; color:#171717;">${escapeHtml(w.text)}</td>
        </tr>`,
          )
          .join("")}
      </table>
      <p style="margin:10px 0 0 0; font-size:12px; color:#64748B;">Google usually takes weeks to react to new pages and text, so their results show in later emails.</p>
    </div>`;
}

export function renderReport(m: WeeklyMetrics): string {
  const kpiCell = (label: string, value: string | number, extra?: string) => `
    <td valign="top" style="width:25%; padding:16px 8px; background:#F8F5F1; border-radius:12px; text-align:center; vertical-align:top;">
      <p style="margin:0 0 6px 0; font-size:10px; font-weight:700; color:#64748B; text-transform:uppercase; letter-spacing:0.5px;">${escapeHtml(label)}</p>
      <p style="margin:0; font-size:28px; font-weight:700; color:#171717; font-family:Georgia,serif; line-height:1;">${value}</p>
      ${extra ? `<p style="margin:6px 0 0 0; font-size:11px; color:#64748B;">${extra}</p>` : ""}
    </td>
  `;

  const hotLeadsRows = m.hotLeads.length
    ? m.hotLeads
        .map(
          (l) => `
        <tr>
          <td style="padding:12px 16px; border-bottom:1px solid #EAE4DA; font-size:14px; color:#171717;">
            <div style="font-weight:600;">${escapeHtml(l.name)}</div>
            <div style="font-size:12px; color:#64748B; margin-top:2px;">
              ${l.email ? `<a href="mailto:${escapeHtml(l.email)}" style="color:#64748B; text-decoration:none;">${escapeHtml(l.email)}</a>` : ""}
              ${l.email && l.phone ? " · " : ""}
              ${l.phone ? `<a href="tel:${escapeHtml(l.phone)}" style="color:#64748B; text-decoration:none;">${escapeHtml(l.phone)}</a>` : ""}
            </div>
          </td>
          <td style="padding:12px 16px; border-bottom:1px solid #EAE4DA; font-size:12px; color:#64748B; white-space:nowrap;">
            <span style="background:#E11D48; color:#ffffff; padding:2px 8px; border-radius:999px; font-size:10px; font-weight:700; text-transform:uppercase; letter-spacing:0.5px;">${escapeHtml(l.source)}</span>
            <div style="margin-top:4px; color:#94A3B8;">${fmtDate(l.created_at)}</div>
          </td>
        </tr>`,
        )
        .join("")
    : `<tr><td colspan="2" style="padding:24px 16px; text-align:center; font-size:13px; color:#94A3B8;">No hot leads ${period(m).current}.</td></tr>`;

  const body = `
    <p style="margin:0 0 8px 0; font-size:11px; font-weight:700; color:#E11D48; text-transform:uppercase; letter-spacing:3px;">
      Website results
    </p>
    <h1 style="margin:0 0 4px 0; font-size:24px; font-weight:700; color:#171717; line-height:1.2;">
      PLACES, ${fmtDate(m.weekStart)} to ${fmtDate(m.weekEnd)}
    </h1>
    <p style="margin:0 0 24px 0; font-size:16px; line-height:1.5; color:#334155;">
      ${renderSummary(m)}
    </p>

    ${renderResults(m, kpiCell)}

    ${renderWork(m)}

    ${m.ga4
      ? `<!-- Chart: this week vs last week -->
        <div style="margin-bottom:24px; padding:16px; background:#ffffff; border:1px solid #EAE4DA; border-radius:12px;">
          <p style="${CARD_TITLE}">Website visits per day</p>
          ${renderSessionsLineChart(m.ga4.dailySessions, m.ga4.prevDailySessions)}
          ${m.ga4.prevDailySessions[0]?.date <= COUNTING_CHANGED
            ? `<p style="margin:12px 0 0 0; font-size:12px; color:#64748B;">On 22 and 23 December we stopped counting robots and visitors who never touch the page, so visits before and after those days can't be compared.</p>`
            : ""}
        </div>`
      : `<div style="margin-bottom:24px; padding:12px 16px; background:#F8F5F1; border-radius:8px; font-size:12px; color:#64748B;">
          Website traffic data isn't available. The Google Analytics connection needs a check.
        </div>`}

    <!-- Section 4: Where the leads came from -->
    ${m.leadsBySource.length > 0
      ? `<div style="margin-bottom:24px; padding:16px; background:#ffffff; border:1px solid #EAE4DA; border-radius:12px;">
          <p style="margin:0 0 8px 0; font-size:10px; font-weight:700; color:#E11D48; text-transform:uppercase; letter-spacing:2px;">
            Where new leads came from ${period(m).current}
          </p>
          ${renderHorizontalBars(
            m.leadsBySource.map((s) => ({ name: s.name, value: s.value })),
            { color: "#171717" },
          )}
        </div>`
      : ""}

    <!-- Section 5: Hot leads to follow up -->
    <h2 style="margin:32px 0 12px 0; font-size:16px; font-weight:700; color:#171717;">Hot leads to follow up</h2>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#ffffff; border:1px solid #EAE4DA; border-radius:12px; overflow:hidden;">
      ${hotLeadsRows}
    </table>

    ${m.listingIssues && (m.listingIssues.mustFix > 0 || m.listingIssues.toCheck > 0)
      ? `<!-- Section 6: Listing data to fix -->
    <h2 style="margin:32px 0 12px 0; font-size:16px; font-weight:700; color:#171717;">Listings to fix</h2>
    <p style="margin:0 0 12px 0; font-size:14px; color:#475569;">
      <strong style="color:#B91C1C;">${m.listingIssues.mustFix} must fix</strong> (wrong currency, impossible price or area: visitors see wrong numbers)
      · ${m.listingIssues.toCheck} to check.
    </p>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#ffffff; border:1px solid #EAE4DA; border-radius:12px; overflow:hidden;">
      ${m.listingIssues.top
        .map(
          (t) => `<tr><td style="padding:10px 14px; border-bottom:1px solid #F1ECE4; font-size:13px;">
            <span style="color:${t.mustFix ? "#B91C1C" : "#92400E"}; font-weight:600;">${t.mustFix ? "Must fix" : "Check"}</span>
            · #${t.id} ${escapeHtml(t.title ?? "")}<br/>
            <span style="color:#64748B;">${escapeHtml(t.rule)}</span>
          </td></tr>`,
        )
        .join("")}
    </table>`
      : ""}

    ${m.crawlerView
      ? `<!-- Section 7: Pages search engines and AI tools can't read -->
    <h2 style="margin:32px 0 12px 0; font-size:16px; font-weight:700; color:#171717;">Pages Google and AI search can read</h2>
    ${m.crawlerView.thin.length === 0
      ? `<p style="margin:0; font-size:14px; color:#166534;">All ${m.crawlerView.checked} pages checked show their full text to crawlers that don't run JavaScript (ChatGPT, Perplexity, Claude).${m.crawlerView.partial ? " (Partial run: time limit reached.)" : ""}</p>`
      : `<p style="margin:0 0 12px 0; font-size:14px; color:#475569;">
      <strong style="color:#B91C1C;">${m.crawlerView.thin.length} of ${m.crawlerView.checked} pages</strong> show crawlers fewer than ${MIN_CRAWLER_WORDS} words (or don't load), so AI search and Google's first pass see an almost empty page. Ask the developer to render them on the server.
    </p>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#ffffff; border:1px solid #EAE4DA; border-radius:12px; overflow:hidden;">
      ${m.crawlerView.thin
        .slice(0, 25)
        .map(
          (t) => `<tr><td style="padding:10px 14px; border-bottom:1px solid #F1ECE4; font-size:13px;">
            ${escapeHtml(t.path)} <span style="color:#64748B;">· ${t.status === 200 ? `${t.words} words` : t.status ? `HTTP ${t.status}` : "did not load"}</span>
          </td></tr>`,
        )
        .join("")}
    </table>`}`
      : ""}

    ${m.crawlerView && m.crawlerView.hreflang.pairs > 0
      ? `<!-- Section 8: Arabic site language pairs -->
    <h2 style="margin:32px 0 12px 0; font-size:16px; font-weight:700; color:#171717;">Translated pages: language pairing</h2>
    ${m.crawlerView.hreflang.issues.length === 0
      ? `<p style="margin:0; font-size:14px; color:#166534;">All ${m.crawlerView.hreflang.pairs} pages with translated versions (Arabic, Chinese, Turkish) are set up correctly (every version loads, they all point to each other, each is its own canonical).</p>`
      : `<p style="margin:0 0 12px 0; font-size:14px; color:#475569;"><strong style="color:#B91C1C;">${m.crawlerView.hreflang.issues.length} problem(s)</strong> across ${m.crawlerView.hreflang.pairs} pages with translated versions (Arabic, Chinese, Turkish). Google may show the wrong language or ignore the pairing until fixed.</p>
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#ffffff; border:1px solid #EAE4DA; border-radius:12px; overflow:hidden;">
      ${m.crawlerView.hreflang.issues
        .slice(0, 25)
        .map((i) => `<tr><td style="padding:10px 14px; border-bottom:1px solid #F1ECE4; font-size:13px;">${escapeHtml(i.path)} <span style="color:#64748B;">· ${escapeHtml(i.problem)}</span></td></tr>`)
        .join("")}
    </table>`}`
      : ""}

    <div style="margin:32px 0 8px 0; padding:16px 20px; background:#171717; border-radius:12px; text-align:center;">
      <a href="https://places-egy.com/dashboard" style="display:inline-block; color:#ffffff; text-decoration:none; font-weight:600; font-size:14px;">
        Open the leads dashboard →
      </a>
    </div>

    <p style="margin:24px 0 0 0; font-size:12px; color:#94A3B8; text-align:center;">
      Auto-generated ${m.days === 14 ? "every second Monday" : "every Monday"}. Reply to this email to hand off feedback on what to add.
    </p>
  `;

  // Minimal wrapper — no need for the marketing brandedShell here since
  // this is an internal report, not a customer-facing email. Just a clean
  // Gmail-safe container.
  return `<!doctype html>
    <html><body style="margin:0; padding:0; background:#F8F5F1; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#F8F5F1;">
      <tr><td align="center" style="padding:24px 8px;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="width:100%; max-width:600px; background:#ffffff; border-radius:16px; padding:28px 20px;">
          <tr><td>${body}</td></tr>
        </table>
      </td></tr>
    </table>
    </body></html>`;
}

const WHO_GETS_WEEKLY = ["admin@places-egy.com"];
const WHO_GETS_TWO_WEEKS = ["mohamed.safwat@places-egy.com", "ahmed.eslam@places-egy.com"];

const FIRST_TWO_WEEK_MONDAY = Date.UTC(2026, 11, 28);

/** True on 28 Dec 2026 and every second week after it. */
export function isTwoWeekMonday(now: Date): boolean {
  const weeks = Math.floor((now.getTime() - FIRST_TWO_WEEK_MONDAY) / (7 * 24 * 60 * 60 * 1000));
  return weeks >= 0 && weeks % 2 === 0;
}

// Example subject: "PLACES website results · 8 WhatsApp clicks · 1 call click · 3 new leads"
async function sendReport(m: WeeklyMetrics, recipients: string[]): Promise<void> {
  const html = renderReport(m);
  const contacts = m.ga4?.results?.contacts;
  const subject = [
    m.days === 14 ? "PLACES website results, last 2 weeks" : "PLACES website results",
    ...(contacts ? [plural(contacts.whatsapp, "WhatsApp click"), plural(contacts.calls, "call click")] : []),
    plural(m.leadsThisWeek, "new lead"),
  ].join(" · ");
  // One at a time with a pause: Resend limits requests per second, and a
  // refused email is only logged, so a burst could skip someone silently.
  for (const to of recipients) {
    await sendMail({ to, subject, html });
    await new Promise((resolve) => setTimeout(resolve, 600));
  }
  console.log(`[weekly-report] ${m.days} days, ${m.weekStart} to ${m.weekEnd}: ${m.leadsThisWeek} leads, sent to ${recipients.length}`);
}

// The exported cron handler. Called by the same cron-job.org config that
// runs the other weekly jobs. Auth via x-cron-token header, same shared
// secret pattern as regenerate-report + send-favorites-digests.
export async function weeklyReportHandler(
  req: Request,
  res: Response,
): Promise<void> {
  const cronToken = process.env.CRON_TOKEN;
  if (!cronToken) {
    res.status(503).json({ message: "CRON_TOKEN not configured" });
    return;
  }
  const provided = req.header("x-cron-token");
  if (!provided || provided !== cronToken) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
  try {
    const [issues, crawlerView] = await Promise.all([fetchListingIssues(), checkCrawlerView()]);
    const checks: SiteChecks = { listingIssues: issues, crawlerView };
    const metrics = await fetchMetrics(7, checks);
    await sendReport(metrics, WHO_GETS_WEEKLY);
    const twoWeeks = isTwoWeekMonday(new Date());
    if (twoWeeks) await sendReport(await fetchMetrics(14, checks), WHO_GETS_TWO_WEEKS);
    res.json({ ok: true, twoWeeks, ...metrics });
  } catch (err) {
    console.error("[weekly-report] failed:", err);
    res.status(500).json({ message: (err as Error).message });
  }
}
