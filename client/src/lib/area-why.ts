// Wording for the "why this area + map + advisor" section on the rent / buy /
// income pages (20 Dec). Shared by the React pages (components/AreaMapSection)
// and the server render (server/seo/render.ts), so keep it free of "@/" imports.
// The reasons themselves come from the area guides (location-content*.ts).

import { LOCATION_CONTENT, type WhyCard } from "./location-content";
import { LOCATION_CONTENT_AR } from "./location-content-ar";

type Deal = "rent" | "buy" | "income-property";

export const ADVISOR_PHONE_TEL = "tel:+201063618217";
export const ADVISOR_PHONE_SHOWN = "+20 106 361 8217";

/** Companies' reasons on rent pages, investors' on buy and income pages. */
export function areaWhy(areaSlug: string, deal: Deal, ar: boolean): WhyCard | undefined {
  const c = ar ? LOCATION_CONTENT_AR[areaSlug] ?? LOCATION_CONTENT[areaSlug] : LOCATION_CONTENT[areaSlug];
  return c?.why[deal === "rent" ? "operators" : "investors"];
}

/** "Why companies choose New Cairo" / "Why investors buy in New Cairo". */
export function areaWhyHeading(deal: Deal, area: string, ar: boolean): string {
  if (ar) return deal === "rent" ? `لماذا تختار الشركات ${area}` : `لماذا يستثمر المشترون في ${area}`;
  return deal === "rent" ? `Why companies choose ${area}` : `Why investors buy in ${area}`;
}

const WHAT_EN: Record<Deal, string> = { rent: "Offices for rent", buy: "Offices for sale", "income-property": "Income properties" };
const WHAT_AR: Record<Deal, string> = { rent: "مكاتب للإيجار", buy: "مكاتب للبيع", "income-property": "عقارات مدرة للدخل" };

/** Cairo hubs: "Offices for rent on the map". */
export function hubMapHeading(deal: Deal, ar: boolean): string {
  return ar ? `${WHAT_AR[deal]} على الخريطة` : `${WHAT_EN[deal]} on the map`;
}

export function hubMapLead(ar: boolean): string {
  return ar
    ? "كل المشروعات التي بها وحدات متاحة في القاهرة، على خريطة واحدة. اضغط على أي مشروع لترى الوحدات المتاحة فيه."
    : "Every project with units available across Cairo, on one map. Tap a project to see what's available there.";
}

/** The line above the phone number. `area` null = a Cairo hub. */
export function advisorLine(deal: Deal, area: string | null, ar: boolean): string {
  if (area) return ar ? `تحدث مع مستشار من PLACES عن المكاتب في ${area}` : `Talk to an advisor about offices in ${area}`;
  if (ar) return deal === "rent" ? "لست متأكدًا أي منطقة تناسب فريقك؟ تحدث مع مستشار من PLACES." : "لست متأكدًا أين تشتري؟ تحدث مع مستشار من PLACES.";
  return deal === "rent" ? "Not sure which area suits your team? Talk to an advisor." : "Not sure which area to buy in? Talk to an advisor.";
}
