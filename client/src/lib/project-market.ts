// "Sizes and rents" lines on the project pages, worked out from the offices
// available right now, so they never go out of date. Shared by the React page
// and the server render, so no "@/" imports. Never says how many units there
// are (copy rule), and leaves out rented units.

import type { Project } from "./projects";
import { areaAr } from "./listing-text-ar";
import { LOCATION_CONTENT } from "./location-content";
import { listingsOfProject, perSqmRange, projectAreaSlug } from "./project-pages";

export interface MarketRow {
  project?: string | null;
  location?: string | null;
  area_sqm?: number | null;
  price?: number | null;
  currency?: string | null;
  transaction_type?: string | null;
  rental_status?: string | null;
  furnishing?: string | null;
}

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

const span = (values: number[]): [number, number] | null => (values.length ? [Math.min(...values), Math.max(...values)] : null);

const range = ([lo, hi]: [number, number], lang: "en" | "ar") =>
  fmt(lo) === fmt(hi) ? fmt(lo) : lang === "ar" ? `بين ${fmt(lo)} و${fmt(hi)}` : `${fmt(lo)} to ${fmt(hi)}`;

/** Plain sentences about sizes and rents in `project`; empty when nothing is available. */
export function projectMarketFacts(project: Project, inventory: MarketRow[], lang: "en" | "ar"): string[] {
  const ar = lang === "ar";
  const free = inventory.filter((r) => r.rental_status !== "rented");
  const rows = listingsOfProject(project, free);
  const rentRows = rows.filter((r) => r.transaction_type === "rent");
  const saleRows = rows.filter((r) => r.transaction_type === "sale");
  const areas = (list: MarketRow[]) => span(list.map((r) => Number(r.area_sqm)).filter((n) => n > 0));
  const out: string[] = [];

  const rentAreas = areas(rentRows);
  if (rentAreas) out.push(ar ? `مساحات المكاتب المتاحة للإيجار ${range(rentAreas, lang)} م².` : `Offices available to rent measure ${range(rentAreas, lang)} m².`);
  const saleAreas = areas(saleRows);
  if (saleAreas) out.push(ar ? `مساحات المكاتب المتاحة للبيع ${range(saleAreas, lang)} م².` : `Offices available to buy measure ${range(saleAreas, lang)} m².`);

  const rent = perSqmRange(rows, "rent");
  if (rent) {
    // Work out a monthly cost for a size that can really be rented here.
    const size = [100, 1000].find((n) => rentAreas && rentAreas[0] <= n * 1.5 && rentAreas[1] >= n * 0.75);
    const month: [number, number] = [rent[0] * (size ?? 0), rent[1] * (size ?? 0)];
    if (size)
      out.push(
        ar
          ? `الإيجار الشهري لمساحة ${fmt(size)} م² بأسعار الجنيه المعتادة هنا ${range(month, lang)} جنيه تقريبًا، قبل أي مصاريف صيانة غير مشمولة في الإيجار.`
          : `At the typical rent in pounds here, ${fmt(size)} m² costs about EGP ${range(month, lang)} a month, before any service charge that is not included.`,
      );
    // The same middle-half range for the whole city, to compare against.
    const slug = projectAreaSlug(project);
    const area = slug ? Object.values(LOCATION_CONTENT).find((l) => l.slug === slug) : null;
    const city = area ? perSqmRange(free.filter((r) => r.location === area.displayName), "rent") : null;
    if (slug && area && city)
      out.push(
        ar
          ? `للمقارنة، الإيجار المطلوب عادة في ${areaAr(slug)} ${range(city, lang)} جنيه للمتر شهريًا.`
          : `For comparison, the typical asking rent across ${area.displayName} is EGP ${range(city, lang)} per m² a month.`,
      );
  }

  const usd = span(
    rentRows
      .filter((r) => (r.currency ?? "").toUpperCase() === "USD" && Number(r.price) > 0 && Number(r.area_sqm) > 0)
      .map((r) => Number(r.price) / Number(r.area_sqm)),
  );
  if (usd) out.push(ar ? `الإيجارات المسعّرة بالدولار هنا ${range(usd, lang)} دولارًا للمتر شهريًا.` : `Rents quoted in dollars here are USD ${range(usd, lang)} per m² a month.`);
  return out;
}
