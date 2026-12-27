// Work that went live on the website, in words anyone on the team understands.
// The Monday email lists the entries of the last 7 days under "Work done on the
// website this week". Dates are the day it went live (Cairo). Newest first.
// Add only work that is live, and never a result that was not measured.

export interface WorkEntry {
  date: string; // YYYY-MM-DD
  text: string;
}

export const WORK_LOG: WorkEntry[] = [
  { date: "2026-12-27", text: "Google Analytics now separates our own buttons from real traffic sources" },
  { date: "2026-12-25", text: "Nine free office calculators launched, in English and Arabic" },
  { date: "2026-12-25", text: "Six main developer pages rewritten with sourced facts" },
  { date: "2026-12-25", text: "Sources added to the blog posts, and five Arabic posts made longer" },
  { date: "2026-12-25", text: "Listings and area pages load less code" },
  { date: "2026-12-24", text: "Links added between blog posts and the pages they support" },
  { date: "2026-12-23", text: "Core and shell offices article rewritten, in English and Arabic" },
  { date: "2026-12-22", text: "New Google titles and descriptions for the pages people see most" },
  { date: "2026-12-22", text: "Shorter viewing request form, with clearer viewing buttons" },
];

export function workBetween(from: string, to: string, log: WorkEntry[] = WORK_LOG): WorkEntry[] {
  return log.filter((e) => e.date >= from && e.date <= to).sort((a, b) => b.date.localeCompare(a.date));
}
