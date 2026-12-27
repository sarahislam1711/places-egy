// "Compare nearby projects" on the project pages: the closest projects that
// also have offices listed, with their rent and sizes right now. Shared by the
// React page and the server render, so no "@/" imports.
//
// Pins copied from the project_coordinates table on 27 Dec 2026. Left out:
// Business Plus (pinned in Alexandria by mistake), and KOV, Granoy and ZED East,
// which have no pin we could confirm.

import type { Project } from "./projects";
import { listingsOfProject, perSqmRange, projectBySlug, projectPath, projectSlug } from "./project-pages";
import type { MarketRow } from "./project-market";

const PINS: Record<string, [number, number]> = {
  "5a": [30.00868, 31.40214],
  "bavaria-town": [29.98016, 31.33955],
  "cairo-business-park": [30.05083, 31.51408],
  "cairo-festival-city": [30.03286, 31.41001],
  "district-5": [29.95629, 31.4506],
  downtown: [30.018, 31.41141],
  ednc: [30.01483, 31.51462],
  enawalks: [30.018, 31.46424],
  "lake-town": [30.02675, 31.53848],
  "mivida-business-park": [30.00686, 31.52942],
  "mivida-the-place": [30.00437, 31.52985],
  "north-plus": [30.02835, 31.4812],
  "one-ninety": [30.01493, 31.40482],
  "park-st-west": [30.02536, 31.01081],
  revolve: [30.0422, 31.495],
  "south-gate": [30.02539, 31.47421],
  "three-sixty": [30.02774, 31.55108],
  "top-90": [30.02566, 31.49006],
  "trivium-complex": [30.02842, 31.48602],
  "trivium-square": [30.02779, 31.4768],
  "u-venues": [30.0076, 31.40326],
  "waterway-1": [30.02863, 31.47484],
  "waterway-2": [30.02922, 31.48256],
  "waterway-the-view": [30.01963, 31.51334],
  "waterway-villas": [30.03964, 31.50923],
};

const MAX_KM = 6;
const LIMIT = 3;

/** Straight-line distance in km; flat-earth maths is exact enough within a city. */
function km([lat1, lon1]: [number, number], [lat2, lon2]: [number, number]): number {
  const y = (lat2 - lat1) * 111.2;
  const x = (lon2 - lon1) * 111.2 * Math.cos((lat1 * Math.PI) / 180);
  return Math.hypot(x, y);
}

export interface NearbyProject {
  project: Project;
  /** English path; callers localise it. */
  path: string;
  facts: string[];
}

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

export function nearbyProjects(project: Project, inventory: MarketRow[], lang: "en" | "ar"): NearbyProject[] {
  const here = PINS[projectSlug(project.name)];
  if (!here) return [];
  const free = inventory.filter((r) => r.rental_status !== "rented" && r.transaction_type === "rent");
  const ar = lang === "ar";
  return Object.entries(PINS)
    .map(([slug, pin]) => ({ project: projectBySlug(slug), away: km(here, pin) }))
    .filter((p): p is { project: Project; away: number } => !!p.project && p.project !== project && p.away <= MAX_KM)
    .sort((a, b) => a.away - b.away)
    .flatMap(({ project: other, away }) => {
      const rows = listingsOfProject(other, free);
      const areas = rows.map((r) => Number(r.area_sqm)).filter((n) => n > 0);
      if (!areas.length) return [];
      const metres = Math.max(100, Math.round(away * 10) * 100);
      const distance =
        metres < 1000
          ? ar ? `على بُعد نحو ${metres} متر في خط مستقيم` : `About ${metres} m away in a straight line`
          : ar ? `على بُعد نحو ${(metres / 1000).toFixed(1)} كم في خط مستقيم` : `About ${(metres / 1000).toFixed(1)} km away in a straight line`;
      const [lo, hi] = [Math.min(...areas), Math.max(...areas)];
      const sizes = fmt(lo) === fmt(hi) ? (ar ? `للإيجار ${fmt(lo)} م²` : `${fmt(lo)} m² to rent`) : ar ? `للإيجار من ${fmt(lo)} إلى ${fmt(hi)} م²` : `${fmt(lo)} to ${fmt(hi)} m² to rent`;
      const rent = perSqmRange(rows, "rent");
      const usd = rows.filter((r) => (r.currency ?? "").toUpperCase() === "USD" && Number(r.price) > 0 && Number(r.area_sqm) > 0).map((r) => Number(r.price) / Number(r.area_sqm));
      const span = (a: number, b: number) => (fmt(a) === fmt(b) ? fmt(a) : ar ? `${fmt(a)} إلى ${fmt(b)}` : `${fmt(a)} to ${fmt(b)}`);
      const price = rent
        ? ar ? `${span(rent[0], rent[1])} جنيه للمتر شهريًا عادةً` : `Typically EGP ${span(rent[0], rent[1])} per m² a month`
        : usd.length
          ? ar ? `${span(Math.min(...usd), Math.max(...usd))} دولارًا للمتر شهريًا` : `USD ${span(Math.min(...usd), Math.max(...usd))} per m² a month`
          : null;
      return [{ project: other, path: projectPath(other), facts: [distance, sizes, ...(price ? [price] : [])] }];
    })
    .slice(0, LIMIT);
}
