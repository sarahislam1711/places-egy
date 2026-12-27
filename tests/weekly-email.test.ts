import { test } from "node:test";
import assert from "node:assert/strict";
import { clickToContact, countDirectContacts, groupPages, groupVisitOrigins, sumContacts, type ContactRow, type Period, type VisitRow, ownClicksOver } from "../server/visit-origins";
import { WORK_LOG, workBetween } from "../server/work-log";
import { cairoMidnight, isTwoWeekMonday, renderReport, type WeeklyMetrics } from "../server/weekly-report";

const visit = (channel: string, source: string, sessions: number, period: Period = "this"): VisitRow => ({ channel, source, medium: "", period, sessions });
const contact = (channel: string, source: string, event: string, count: number, period: Period = "this"): ContactRow => ({ channel, source, medium: "", period, event, count });

test("AI tools are named and grouped, however GA4 files them", () => {
  const ai = groupVisitOrigins(
    [visit("AI Assistant", "chatgpt.com", 8), visit("Referral", "chatgpt.com", 1), visit("AI Assistant", "perplexity.ai", 2), visit("AI Assistant", "chatgpt.com", 9, "prev")],
    [contact("AI Assistant", "chatgpt.com", "whatsapp_click", 1)],
  ).find((o) => o.group === "AI assistants");
  assert.deepEqual(ai, {
    group: "AI assistants", sessions: 11, prevSessions: 9, whatsapp: 1, calls: 0, forms: 0,
    detail: [{ name: "ChatGPT", sessions: 9 }, { name: "Perplexity", sessions: 2 }],
  });
});

test("every visit and contact lands in exactly one group", () => {
  const visits = [
    visit("Organic Search", "google", 30), visit("Organic Search", "bing", 1), visit("Paid Search", "google", 5),
    visit("Organic Social", "l.instagram.com", 7), visit("Organic Social", "ig", 2), visit("Direct", "(direct)", 40), visit("Unassigned", "(not set)", 3),
  ];
  const contacts = [
    contact("Organic Search", "google", "whatsapp_click", 4), contact("Direct", "(direct)", "call_click", 1),
    contact("Organic Social", "ig", "viewing_request_submit", 1), contact("Organic Search", "google", "listing_view", 50),
  ];
  const out = groupVisitOrigins(visits, contacts);
  assert.deepEqual(out.map((o) => [o.group, o.sessions]), [
    ["Google, other search and direct", 74], ["AI assistants", 0], ["Social media", 9], ["Paid ads", 5],
  ]);
  assert.deepEqual(out[0].detail.map((d) => d.name), ["Google", "Bing", "Direct"]);
  assert.equal(countDirectContacts(contacts), 1);
  assert.deepEqual(sumContacts(contacts, "this"), { whatsapp: 4, calls: 1, forms: 1 });
  assert.equal(out.reduce((t, o) => t + o.whatsapp + o.calls + o.forms, 0), 6);
});

test("pages are grouped across languages, our own dashboard left out", () => {
  const row = (path: string, sessions: number, contacts = 0) => ({ path, sessions, contacts });
  assert.deepEqual(
    groupPages([row("/", 5), row("/ar", 2, 3), row("/ar/blog/x", 1, 2), row("/guides/y", 4), row("/zh/rent", 1), row("/arabella", 1), row("/dashboard", 9), row("(not set)", 25)]),
    [
      { group: "Homepage", sessions: 7, contacts: 3 },
      { group: "Guides and blog", sessions: 5, contacts: 2 },
      { group: "Area and office type pages", sessions: 1, contacts: 0 },
      { group: "Other pages", sessions: 1, contacts: 0 },
    ],
  );
});

test("the work log is dated, and only the week's entries are picked", () => {
  for (const e of WORK_LOG) assert.match(e.date, /^\d{4}-\d{2}-\d{2}$/);
  const log = [{ date: "2027-01-01", text: "a" }, { date: "2027-01-05", text: "b" }, { date: "2027-01-09", text: "c" }];
  assert.deepEqual(workBetween("2027-01-02", "2027-01-09", log).map((e) => e.text), ["c", "b"]);
});

const base: WeeklyMetrics = {
  days: 7,
  leadsThisWeek: 2, leadsPrevWeek: 1, leadsDeltaPct: 100, topSource: null, topPage: null, contactedThisWeek: 1, hotLeads: [], leadsBySource: [],
  weekStart: "2027-01-04", weekEnd: "2027-01-11", ga4: null, listingIssues: null, crawlerView: null, work: [],
};

test("the email still goes out with leads when GA4 is down", () => {
  const html = renderReport(base);
  assert.match(html, /2 new leads/);
  assert.match(html, /Google Analytics connection needs a check/);
  assert.doesNotMatch(html, /undefined|NaN|Where they came from/);
});

test("the two-week email goes out every second Monday from 28 Dec 2026", () => {
  const nine = (day: string) => new Date(`${day}T09:00:00+02:00`);
  assert.deepEqual(
    ["2026-12-28", "2027-01-04", "2027-01-11", "2027-01-18", "2027-01-25"].map((d) => isTwoWeekMonday(nine(d))),
    [true, false, true, false, true],
  );
  assert.equal(isTwoWeekMonday(new Date("2027-06-28T09:00:00+03:00")), true); // summer time, 26 weeks on
});

test("the two-week email never calls its numbers one week's", () => {
  const html = renderReport({ ...base, days: 14, work: [{ date: "2027-01-05", text: "x" }] });
  assert.match(html, /in the last 2 weeks/);
  assert.doesNotMatch(html, /this week|last week/i);
});

test("our own click count replaces GA4's for the periods it covers", () => {
  const click = (kind: string, utm_source: string | null, utm_medium: string | null = null) => clickToContact({ kind, utm_source, utm_medium }, "this");
  const own = [click("whatsapp", "google.com", "organic"), click("whatsapp", "chatgpt.com", "referral"), click("call", null), click("whatsapp", "l.instagram.com", "referral"), click("call", "google", "cpc")];
  const ga4 = [contact("Direct", "(direct)", "whatsapp_click", 2), contact("Direct", "(direct)", "whatsapp_click", 7, "prev"), contact("Direct", "(direct)", "contact_form_submit", 1)];
  const merged = ownClicksOver(ga4, own, ["this"]);
  assert.deepEqual(sumContacts(merged, "this"), { whatsapp: 3, calls: 2, forms: 1 });
  assert.equal(sumContacts(merged, "prev").whatsapp, 7);
  assert.equal(countDirectContacts(merged), 2);
  assert.deepEqual(groupVisitOrigins([], merged).map((o) => [o.group, o.whatsapp, o.calls]), [
    ["Google, other search and direct", 1, 1], ["AI assistants", 1, 0], ["Social media", 1, 0], ["Paid ads", 0, 1],
  ]);
  assert.deepEqual(ownClicksOver(ga4, own, []), ga4);
});

test("days start at midnight in Cairo, winter and summer", () => {
  assert.equal(cairoMidnight("2026-12-28").toISOString(), "2026-12-27T22:00:00.000Z");
  assert.equal(cairoMidnight("2027-07-05").toISOString(), "2027-07-04T21:00:00.000Z");
});
