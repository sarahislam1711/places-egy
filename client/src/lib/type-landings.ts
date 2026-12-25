// Office-type pages (19 Dec): /rent/small-offices and /rent/furnished-offices
// (+ /ar twins). Searches the portals win and PLACES had no page for
// (competitor check 5 Dec: "مكتب صغير للايجار", "مكتب مفروش للايجار").
// Same rules as the area pages: live data only, no listing counts in the text,
// a real 404 under LANDING_MIN_UNITS. Server render: server/seo/render.ts
// (renderTypeLanding). Keep free of "@/" imports: the server imports it too.
import {
  LANDING_LOCATIONS,
  LANDING_MIN_UNITS,
  eligibleLandingPages,
  fmt,
  fmtMoney,
  hubRows,
  landingPath,
  landingStats,
  roundNice,
  type LandingListing,
  type LandingStats,
} from "./landing-pages";
import { CAIRO_AR, fmtMoneyAr, medianLabelAr } from "./landing-pages-ar";
import { areaAr } from "./listing-text-ar";

export type TypeSlug = "small-offices" | "furnished-offices";

/** Largest office on the small-offices page. */
export const SMALL_MAX_SQM = 100;

export interface TypeLanding {
  slug: TypeSlug;
  match: (l: LandingListing) => boolean;
  /** "Small offices" / "مكاتب صغيرة": short label for links. */
  label: { en: string; ar: string };
  /** H1 and main keyword. */
  h1: { en: string; ar: string };
  /** One line under the title on the photo cards. */
  blurb: { en: string; ar: string };
  /** Photo for the cards (from the user, 20 Dec). */
  image: string;
}

export const TYPE_LANDINGS: TypeLanding[] = [
  {
    slug: "small-offices",
    match: (l) => Number(l.area_sqm) > 0 && Number(l.area_sqm) <= SMALL_MAX_SQM,
    label: { en: "Small offices", ar: "مكاتب صغيرة" },
    h1: { en: "Small Offices for Rent in Cairo", ar: "مكاتب صغيرة للإيجار في القاهرة" },
    blurb: { en: "Up to 100 m², for startups and small teams", ar: "حتى 100 م²، للشركات الناشئة والفرق الصغيرة" },
    image: "/images/small-office.jpg",
  },
  {
    slug: "furnished-offices",
    // "serviced" = furnished and managed; both are ready to move into.
    match: (l) => l.furnishing === "furnished" || l.furnishing === "serviced",
    label: { en: "Furnished offices", ar: "مكاتب مفروشة" },
    h1: { en: "Furnished Offices for Rent in Cairo", ar: "مكاتب مفروشة للإيجار في القاهرة" },
    blurb: { en: "Desks and chairs in place, ready to move into", ar: "مجهزة بالمكاتب والكراسي وجاهزة للانتقال" },
    image: "/images/furnished-office-floor.jpg",
  },
];

export const findTypeLanding = (slug: string | undefined) => TYPE_LANDINGS.find((t) => t.slug === slug);
export const typeLandingPath = (slug: TypeSlug) => `/rent/${slug}`;
export const isTypeLandingPath = (p: string) => TYPE_LANDINGS.some((t) => typeLandingPath(t.slug) === p);

/** Available offices for rent of this type across every PLACES location. */
export function typeRows<T extends LandingListing>(all: T[], t: TypeLanding): T[] {
  return hubRows(all, "rent").filter(t.match);
}

/** Type pages that currently have enough stock (sitemap, link lists). */
export function eligibleTypePages(all: LandingListing[]): Array<{ type: TypeLanding; path: string }> {
  return TYPE_LANDINGS.filter((t) => typeRows(all, t).length >= LANDING_MIN_UNITS).map((t) => ({ type: t, path: typeLandingPath(t.slug) }));
}

export interface TypeArea {
  slug: string;
  name: string;
  count: number;
  /** Median EGP rent per m² a month for this type here; null with too few EGP prices. */
  median: number | null;
  /** The area's rent page when it has enough stock, else its area guide. */
  path: string;
}

/** Where this type of office is, biggest area first (counts are for sorting only, never shown). */
export function typeAreas(all: LandingListing[], t: TypeLanding): TypeArea[] {
  const eligible = new Set(eligibleLandingPages(all).filter((p) => p.deal === "rent").map((p) => p.loc.slug));
  return LANDING_LOCATIONS.map((loc) => {
    const rows = typeRows(all, t).filter((l) => l.location === loc.name);
    const s = landingStats(rows, loc.name);
    return {
      slug: loc.slug,
      name: loc.name,
      count: rows.length,
      median: s.perSqm ? s.perSqm[1] : null,
      path: eligible.has(loc.slug) ? landingPath("rent", loc.slug) : `/locations/${loc.slug}`,
    };
  })
    .filter((a) => a.count > 0)
    .sort((a, b) => b.count - a.count);
}

export interface TypeCopy {
  title: string;
  description: string;
  h1: string;
  intro: string;
  /** Hero panel title. */
  promise: string;
  areasHeading: string;
  faqsHeading: string;
  faqs: Array<{ question: string; answer: string }>;
}

const list = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
const listAr = (items: string[]) => (items.length <= 1 ? items.join("") : `${items.slice(0, -1).join("، ")} و${items[items.length - 1]}`);

/** Meta description under Google's ~155-character snippet. */
function fit(options: string[]): string {
  return options.find((o) => o.length <= 155) ?? options[options.length - 1].slice(0, 155);
}

const FEE_EN =
  "No. PLACES represents the company renting the office, free of charge: the landlord pays our fee. We compare offices across buildings, negotiate the rent and terms, and review the lease before you sign.";
const FEE_AR =
  "لا. تمثّل PLACES الشركة المستأجرة مجانًا، ويدفع المالك أتعابنا. نقارن لك المكاتب في أكثر من مبنى، ونتفاوض على الإيجار والشروط، ونراجع العقد قبل التوقيع.";

export function typeCopy(t: TypeLanding, s: LandingStats, areas: TypeArea[]): TypeCopy {
  const small = t.slug === "small-offices";
  const top = areas.slice(0, 3).map((a) => a.name);
  const perSqm = s.perSqm ? `EGP ${fmt(roundNice(s.perSqm[0]))}–${fmt(roundNice(s.perSqm[2]))} per m² a month` : null;
  const faqs: TypeCopy["faqs"] = [];

  if (perSqm) {
    const example = small ? 60 : 150;
    faqs.push({
      question: small ? "How much does a small office cost to rent in Cairo?" : "How much does a furnished office cost to rent in Cairo?",
      answer:
        `Across the EGP-priced ${small ? "small offices" : "furnished offices"} for rent listed on PLACES, the middle half rent for ${perSqm}, ` +
        `so a ${example} m² office typically costs about EGP ${fmtMoney(s.perSqm![0] * example)}–${fmtMoney(s.perSqm![2] * example)} a month. ` +
        "Rent depends on the area, project, floor and finishing.",
    });
  }
  if (top.length) {
    faqs.push({
      question: small ? "Where are the small offices for rent in Cairo?" : "Where are the furnished offices for rent in Cairo?",
      answer: `Most are in ${list(top)} right now. The list below links to the offices for rent in each area.`,
    });
  }
  if (small) {
    faqs.push({
      question: "How many people fit in a small office?",
      answer:
        "Plan for about 9 m² per person in an open-plan office and about 13 m² with private offices and a meeting room. " +
        `So an office of ${SMALL_MAX_SQM} m² seats roughly 8 to 11 people, and 50 m² roughly 4 to 5. Our office size guide works it out for your team.`,
    });
    faqs.push({
      question: "Can I rent a small office furnished?",
      answer: "Yes. Some small offices are offered furnished, ready to move into; each listing shows its finishing. See also our furnished offices for rent.",
    });
  } else {
    faqs.push({
      question: "What is the difference between a finished and a furnished office?",
      answer:
        "A finished office has its floors, ceilings, lighting and air conditioning in place but no furniture. A furnished office also comes with desks and chairs, so a team can move in without a fit-out. A serviced office is furnished and managed, with services included. Each listing shows its level.",
    });
    faqs.push({
      question: "What is included in a furnished office?",
      answer:
        "It varies by landlord. Furniture is included; internet, cleaning, service charges and utilities may or may not be. Ask before the viewing and check the lease, so the monthly cost you compare is the real one.",
    });
  }
  faqs.push({ question: "Do I pay PLACES a fee to rent an office?", answer: FEE_EN });
  faqs.push({
    question: small ? "How do I rent a small office through PLACES?" : "How do I rent a furnished office through PLACES?",
    answer: `Open any listing and choose "Book a viewing", or send us your size, budget, area and move-in date and we'll send a shortlist of matching ${small ? "small" : "furnished"} offices.`,
  });

  const where = top.length ? list(top.slice(0, 2)) : "Cairo";
  return {
    title: `${t.h1.en} | PLACES`,
    description: fit([
      `${small ? `Small offices for rent in Cairo, up to ${SMALL_MAX_SQM} m²` : "Furnished offices for rent in Cairo, ready to move into"}, in ${where} and more.${perSqm ? ` Typical rent ${perSqm}.` : ""} Free tenant representation.`,
      `${small ? `Small offices for rent in Cairo, up to ${SMALL_MAX_SQM} m²` : "Furnished offices for rent in Cairo, ready to move into"}.${perSqm ? ` Typical rent ${perSqm}.` : ""} Free tenant representation.`,
    ]),
    h1: t.h1.en,
    intro: small
      ? `Offices for rent up to ${SMALL_MAX_SQM} m², for startups and small teams, across Cairo's business districts.`
      : "Furnished and serviced offices for rent, ready to move into without a fit-out, across Cairo's business districts.",
    promise: small ? "Small offices for rent" : "Furnished offices for rent",
    areasHeading: small ? "Small offices for rent by area" : "Furnished offices for rent by area",
    faqsHeading: `FAQs About ${t.h1.en}`,
    faqs,
  };
}

export function typeCopyAr(t: TypeLanding, s: LandingStats, areas: TypeArea[]): TypeCopy {
  const small = t.slug === "small-offices";
  const top = areas.slice(0, 3).map((a) => areaAr(a.slug));
  const perSqm = s.perSqm ? `${fmt(roundNice(s.perSqm[0]))} و${fmt(roundNice(s.perSqm[2]))} ج.م للمتر شهريًا` : null;
  const what = small ? "المكاتب الصغيرة" : "المكاتب المفروشة";
  const faqs: TypeCopy["faqs"] = [];

  if (perSqm) {
    const example = small ? 60 : 150;
    faqs.push({
      question: small ? "كم يبلغ إيجار مكتب صغير في القاهرة؟" : "كم يبلغ إيجار مكتب مفروش في القاهرة؟",
      answer:
        `في ${what} المعروضة للإيجار على PLACES بالجنيه المصري، يتراوح إيجار النصف الأوسط بين ${perSqm}، ` +
        `أي أن مكتبًا مساحته ${example} م² يُؤجَّر عادةً بنحو ${fmtMoneyAr(s.perSqm![0] * example)} إلى ${fmtMoneyAr(s.perSqm![2] * example)} ج.م شهريًا. ` +
        "ويختلف الإيجار حسب المنطقة والمشروع والدور ومستوى التشطيب.",
    });
  }
  if (top.length) {
    faqs.push({
      question: small ? "أين توجد المكاتب الصغيرة للإيجار في القاهرة؟" : "أين توجد المكاتب المفروشة للإيجار في القاهرة؟",
      answer: `يقع أغلبها حاليًا في ${listAr(top)}. وتجد في القائمة أدناه روابط المكاتب المتاحة للإيجار في كل منطقة.`,
    });
  }
  if (small) {
    faqs.push({
      question: "كم شخصًا يتسع له مكتب صغير؟",
      answer:
        "خصّص نحو 9 م² للشخص في المكتب المفتوح، ونحو 13 م² عند وجود مكاتب خاصة وغرفة اجتماعات. " +
        `فيتسع مكتب مساحته ${SMALL_MAX_SQM} م² لنحو 8 إلى 11 شخصًا، ومكتب مساحته 50 م² لنحو 4 إلى 5 أشخاص. ويساعدك دليل مساحة المكتب على حسابها لفريقك.`,
    });
    faqs.push({
      question: "هل يمكن استئجار مكتب صغير مفروش؟",
      answer: "نعم. بعض المكاتب الصغيرة معروضة مفروشة وجاهزة للانتقال، وتوضح كل وحدة مستوى تشطيبها. اطّلع أيضًا على المكاتب المفروشة للإيجار.",
    });
  } else {
    faqs.push({
      question: "ما الفرق بين المكتب المتشطب والمكتب المفروش؟",
      answer:
        "المكتب المتشطب مكتمل الأرضيات والأسقف والإضاءة والتكييف لكنه بلا أثاث. أما المكتب المفروش فيأتي أيضًا بالمكاتب والكراسي، فينتقل إليه الفريق دون أعمال تجهيز. والمكتب المخدوم مفروش ومُدار مع خدمات مشمولة. وتوضح كل وحدة مستواها.",
    });
    faqs.push({
      question: "ماذا يشمل المكتب المفروش؟",
      answer:
        "يختلف ذلك من مالك لآخر. الأثاث مشمول، أما الإنترنت والنظافة ورسوم الخدمات والمرافق فقد تكون مشمولة أو لا. اسأل قبل المعاينة وراجع العقد، حتى تقارن التكلفة الشهرية الحقيقية.",
    });
  }
  faqs.push({ question: "هل أدفع أتعابًا لـ PLACES عند استئجار مكتب؟", answer: FEE_AR });
  faqs.push({
    question: small ? "كيف أستأجر مكتبًا صغيرًا عن طريق PLACES؟" : "كيف أستأجر مكتبًا مفروشًا عن طريق PLACES؟",
    answer: `افتح أي وحدة واختر «احجز معاينة»، أو أرسل لنا المساحة والميزانية والمنطقة وموعد الانتقال وسنرسل لك قائمة مختصرة بال${small ? "مكاتب الصغيرة" : "مكاتب المفروشة"} المناسبة.`,
  });

  const where = top.length ? listAr(top.slice(0, 2)) : CAIRO_AR;
  return {
    title: `${t.h1.ar} | PLACES`,
    description: fit([
      `${small ? `مكاتب صغيرة للإيجار في القاهرة حتى ${SMALL_MAX_SQM} م²` : "مكاتب مفروشة للإيجار في القاهرة جاهزة للانتقال"} في ${where} وغيرها.${perSqm ? ` الإيجار المعتاد بين ${perSqm}.` : ""} وسيط مجاني للشركات.`,
      `${small ? `مكاتب صغيرة للإيجار في القاهرة حتى ${SMALL_MAX_SQM} م²` : "مكاتب مفروشة للإيجار في القاهرة جاهزة للانتقال"}. وسيط عقاري مجاني للشركات.`,
    ]),
    h1: t.h1.ar,
    intro: small
      ? `مكاتب إدارية للإيجار حتى ${SMALL_MAX_SQM} م²، للشركات الناشئة والفرق الصغيرة، في مناطق الأعمال بالقاهرة.`
      : "مكاتب مفروشة ومخدومة للإيجار، جاهزة للانتقال دون أعمال تجهيز، في مناطق الأعمال بالقاهرة.",
    promise: small ? "مكاتب صغيرة للإيجار" : "مكاتب مفروشة للإيجار",
    areasHeading: small ? "المكاتب الصغيرة للإيجار حسب المنطقة" : "المكاتب المفروشة للإيجار حسب المنطقة",
    faqsHeading: `أسئلة شائعة عن ${t.h1.ar}`,
    faqs,
  };
}

/** "median EGP 1,300 per m² a month" in the page's language. */
export const typeMedianLabel = (median: number, isAr: boolean) =>
  isAr ? medianLabelAr("rent", median) : `Median EGP ${fmt(roundNice(median))} per m² a month`;

/** Related guide links shown under the listings (EN slugs; Arabic twins via localHref). */
export const TYPE_GUIDES: Record<TypeSlug, string[]> = {
  "small-offices": ["office-size-guide", "how-to-rent-office-cairo", "office-rental-prices-cairo-2026"],
  "furnished-offices": ["office-fit-out-costs-cairo", "how-to-rent-office-cairo", "office-rental-prices-cairo-2026"],
};

