// The shape every Chinese (/zh) and Turkish (/tr) text file must fill
// (client/src/lib/intl/zh.ts, tr.ts). One file per language holds all of that
// language's text, so a native reviewer can check everything in one place.
// TypeScript refuses a language file with a missing or misnamed entry.
//
// Keep free of "@/" imports: the server render and build scripts import the
// language files too. Type-only imports from sibling files are fine.
//
// House rules for every string (see seo-plans/11-*):
//   - PLACES always in Latin letters, never transliterated.
//   - No colons in titles or headings; titles at most 60 characters including
//     " | PLACES" (Chinese: about 30 characters).
//   - No listing counts in titles, headings or copy. No "updated as units are
//     listed" filler. Formal business register, no slang. Western digits.
//   - Same facts and figures as the English page; no new claims.

import type { HOME_AR } from "../home-ar";
import type { TR_AR } from "../tenant-rep-ar";
import type { DealSlug, LandingStats, PriceGuideCopy } from "../landing-pages";
import type { TenantRepVariant } from "../tenant-rep-cta";
import type { LocationContentAr } from "../location-content-ar";
// Type-only (erased at build): the Arabic label blocks live in their pages.
import type { WHY_AR } from "../../pages/why-places";
import type { LOC_AR } from "../../pages/locations/detail";

/** Text shape with every literal widened to string; arrays become plain (mutable) arrays, as the page components expect. */
export type Widen<T> = T extends string
  ? string
  : T extends (...args: infer A) => infer R
    ? (...args: A) => Widen<R>
    : T extends readonly (infer U)[]
      ? Widen<U>[]
      : T extends object
        ? { -readonly [K in keyof T]: Widen<T[K]> }
        : T;

export type IntlLang = "zh" | "tr";

/** Slugs of the places named on the pilot pages. */
export type PlaceSlug =
  | "new-cairo"
  | "sheikh-zayed"
  | "maadi"
  | "downtown-cairo"
  | "6th-october"
  | "sheraton"
  | "90th-street"
  | "cairo"
  | "new-capital";

export interface FaqItem {
  question: string;
  answer: string;
}

/** Site chrome: menu, footer, phone bottom bar (same keys as UI.en in ui-text.ts). */
export interface UiText {
  adminOffices: string;
  locations: string;
  services: string;
  about: string;
  resources: string;
  contact: string;
  browseListings: string;
  whatsappDirect: string;
  openMenu: string;
  closeMenu: string;
  lookingFor: string;
  viewAllAdmin: string;
  switchTo: string;
  switchToLabel: string;
  resourcesItems: { blog: string; guides: string; tools: string; stories: string; faqs: string; glossary: string };
  servicesItems: { tenantRep: string; primary: string; resale: string; investment: string; income: string };
  adminItems: {
    rent: { title: string; tagline: string };
    sale: { title: string; tagline: string };
    income: { title: string; tagline: string };
    primary: { title: string; tagline: string };
  };
  footer: {
    tagline: string;
    browse: string;
    allListings: string;
    adminOffices: string;
    explore: string;
    developers: string;
    projects: string;
    locations: string;
    popular: string;
    rentNewCairo: string;
    buyNewCairo: string;
    incomeNewCairo: string;
    rentZayed: string;
    services: string;
    marketReport: string;
    company: string;
    about: string;
    profile: string;
    contact: string;
    resources: string;
    /** Links to the English blog: say so ("Blog (English)"). */
    blog: string;
    /** Not shown on zh/tr pages (there is no Chinese or Turkish blog); keep for shape. */
    otherBlog: string;
    guides: string;
    stories: string;
    faqs: string;
    glossary: string;
    rights: string;
    privacy: string;
    terms: string;
    on: (name: string) => string;
  };
  bar: { browse: string; call: string; whatsapp: string; viewing: string };
  /** Heading of the client logo strip ("Our Customers"; batch 2). */
  ourCustomers: string;
}

/** Contact form on /contact (LeadForm). */
export interface LeadFormText {
  errNameEmail: string;
  errPhone: string;
  errLocation: string;
  name: string;
  email: string;
  phone: string;
  locations: string;
  optional: string;
  sending: string;
  message: string;
  messagePlaceholder: string;
}

/** "Send us your requirements" pop-up form (RequirementsForm). */
export interface RequirementsText {
  intents: { rent: string; buy: string; invest: string; other: string };
  sizes: readonly [string, string, string, string];
  errName: string;
  errPhone: string;
  errEmail: string;
  errGeneric: string;
  thanks: (first: string) => string;
  thanksBody: string;
  whatsapp: string;
  close: string;
  title: string;
  sub: string;
  lookingTo: string;
  areas: string;
  pickAny: string;
  size: string;
  roughly: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  else: string;
  optional: string;
  notesPh: string;
  sending: string;
  send: string;
  fine: string;
}

export interface CookieText {
  title: string;
  bodyDesktop: string;
  bodyMobile: string;
  privacyLink: string;
  privacyHref: string;
  accept: string;
  reject: string;
  dismiss: string;
}

export interface NotFoundText {
  title: string;
  eyebrow: string;
  h1: string;
  lead: string;
  searchLabel: string;
  placeholder: string;
  search: string;
  byLocation: string;
  officesIn: (slug: string, name: string) => string;
  browse: string;
}

/** Listing cards (listings themselves stay in English; the card shows facts). */
export interface ListingText {
  rent: string;
  sale: string;
  income: string;
  /** Rented unit, no date yet. */
  rentedTbd: string;
  /** Rented unit, free from a date (date already formatted for the language). */
  rentedUntil: (date: string) => string;
  /** Locale for the date above, e.g. "zh-CN" / "tr-TR" (Western digits). */
  dateLocale: string;
  sizeLabel: string;
  finishLabel: string;
  priceLabel: string;
  priceOnRequest: string;
  perMonth: string;
  egp: string;
  usd: string;
  details: string;
  /** Button when the listing has its own page in this language (no "(English)"). */
  detailsLocal: string;
  sqm: string;
  /** Card title built from the facts, e.g. "New Cairo office for rent, 205 m²". */
  title: (o: { tx: "rent" | "sale" | "income-property"; commercial: boolean; place: string; size: string }) => string;
  furnishing: Record<"core-shell" | "finished" | "semi-finished" | "fully-finished" | "furnished" | "serviced", string>;
  subtype: Record<"business-park" | "business-building" | "mixed-use" | "mega-mall" | "strip-mall" | "drive-through", string>;
  prev: string;
  next: string;
}

/**
 * The listing page itself (/zh/listings/{id}-{slug}, 19 Dec). Same keys as the
 * English labels in lib/listing-detail-intl.ts (DETAIL_EN).
 */
export interface ListingDetailText {
  home: string;
  listings: string;
  loading: string;
  bookViewing: string;
  /** Short heading + line above the viewing button under the unit details (22 Dec). */
  viewingNudgeTitle: string;
  viewingNudgeText: string;
  perMonth: string;
  total: string;
  /** "Indoor (205 m²) · + roof 40 m² at 500 EGP/m²: 20,000 EGP" */
  outdoorLine: (o: { indoor: string; extra: string; extraSize: string; rate: string; amount: string; cur: string }) => string;
  /** "≈ 1.2M EGP total at 49.50 EGP/USD (18 Dec)" */
  approx: (o: { egp: string; total: boolean; rate: string; date: string }) => string;
  prevImage: string;
  nextImage: string;
  image: (i: number) => string;
  showImage: (i: number) => string;
  aboutUnit: string;
  /** Shown above the description while it has no translation yet. */
  descriptionInEnglish: string;
  unitDetails: string;
  labels: {
    project: string;
    location: string;
    area: string;
    building: string;
    street: string;
    propertyType: string;
    subtype: string;
    developer: string;
    builtUp: string;
    pricePerM2: string;
    maintenanceFees: string;
    maintenance: string;
    floor: string;
    parking: string;
    delivery: string;
    handover: string;
  };
  /** Label of the outdoor-area row, by type ("roof", "terrace", "garden", "outdoor"). */
  extraAreaLabel: (type: string) => string;
  /** The outdoor area's name inside a sentence ("roof"). */
  extraAreaWord: (type: string) => string;
  /** "500 EGP/m²" after the outdoor size. */
  atRate: (rate: string, cur: string) => string;
  propertyType: (v: string) => string;
  maintenanceStatus: (v: string) => string;
  /** "(on indoor + roof: 245 m²)" */
  maintenanceOn: (extra: string, area: string) => string;
  interested: string;
  talkAdvisor: string;
  talkAdvisorLead: string;
  callUs: string;
  whatsapp: string;
  notRightUnit: string;
  sendRequirements: string;
  bookCall: string;
  backToListings: string;
  notRightFit: string;
  similarUnits: string;
  seeAll: (heading: string) => string;
  viewAllListings: string;
  viewUnit: string;
  whatsappMessage: (title: string) => string;
}

/** Deal strip on the home page ("Recently closed"). */
export interface DealText {
  newDeal: string;
  sqm: string;
  leased: string;
  justClosed: string;
  spaceType: string;
  term: string;
  location: string;
  carousel: string;
  prev: string;
  next: string;
  goTo: (n: number) => string;
  aria: (sqm: string, client: string, location: string) => string;
  logoAlt: (client: string) => string;
  /** The admin's English values ("Administrative HQ", "Long-term lease", …), lower-case keys. */
  values: Record<string, string>;
}

export type HomeText = Widen<typeof HOME_AR>;
export type TenantRepPageText = Widen<typeof TR_AR>;

export interface ServiceCardText {
  /** English path of the service page. */
  href: string;
  title: string;
  desc: string;
  promise: string;
  tags: readonly [string, string, string];
  imageAlt: string;
}

/** Shared service-page blocks (hero, comparison table, FAQ aside, carousels). */
export interface ServiceUiText {
  whatsappUs: string;
  whatsapp: string;
  comparedOn: string;
  bestForYou: string;
  questionTitle: string;
  questionText: string;
  ofN: (i: number, n: number, title: string) => string;
  show: (title: string) => string;
  prev: string;
  next: string;
  bestFor: (name: string) => string;
  learnMore: string;
}

export interface TenantRepCalloutText {
  title: string;
  text: string;
  link: string;
  lead: string;
  points: readonly [string, string, string];
  /** Big promise figure ("EGP 0") and the line under it. */
  zero: string;
  zeroLine: string;
  send: string;
}

export interface LandingCopy {
  title: string;
  description: string;
  h1: string;
  intro: string[];
  listHeading: string;
  faqs: FaqItem[];
}

/** Rent / buy / income hubs (/rent) and area pages (/rent/new-cairo). */
export interface DealPagesText {
  home: string;
  /** "Offices for rent in {place}" style heading (keyword first, natural for the language). */
  heading: (deal: DealSlug, place: string) => string;
  /** "Offices for rent" without a place (area cards, hero panel). */
  kind: (deal: DealSlug) => string;
  /** "Median EGP 1,300 per m² a month" (figure already formatted). */
  medianLabel: (deal: DealSlug, figure: string) => string;
  /** Short hero-panel labels for the hub's three figures. */
  stats: { districts: string; medianRent: string; medianPrice: string; sizes: string };
  intro: (deal: DealSlug, place: string, within?: string) => string;
  /** Where offices sit inside the area (New Cairo: "along North and South 90th Street"). */
  within: Partial<Record<PlaceSlug, string>>;
  hubDescription: (deal: DealSlug, topPlaces: string[]) => string;
  areaDescription: (deal: DealSlug, place: string) => string;
  /** Title for <title>: heading + " | PLACES", at most 60 characters (Chinese about 30). */
  title: (deal: DealSlug, place: string) => string;
  faqs: (deal: DealSlug, place: string, s: LandingStats, fmt: { n: (x: number) => string; money: (x: number) => string }) => FaqItem[];
  compare: string;
  send: string;
  market: string;
  byArea: (heading: string) => string;
  pricesOnListing: string;
  more: string;
  faqsTitle: (heading: string) => string;
  moreOffices: string;
  allListings: string;
  loadError: string;
  tryAgain: string;
  promiseFallback: string;
  points: (deal: DealSlug) => readonly [string, string, string];
  projects: (deal: DealSlug, place: string) => string;
  explore: (place: string) => string;
  guide: (place: string) => string;
  guideSub: string;
  allAreas: (deal: DealSlug) => string;
  before: (deal: DealSlug) => string;
  beforeSub: string;
  cantFind: string;
  tellUs: string;
  shortlist: string;
  unitsAvailable: string;
  priceGuide: (deal: DealSlug, place: string, month: string) => PriceGuideCopy;
  guideLabels: Record<"core-shell" | "semi-finished" | "finished" | "furnished" | "under-100" | "100-300" | "300-1000" | "1000-plus", string>;
  months: readonly string[];
  /** Links in "Before you sign": English guide paths with labels in the language. */
  beforeLinks: (deal: DealSlug) => Array<{ path: string; label: string }>;
}

export interface ContactText {
  home: string;
  crumb: string;
  eyebrow: string;
  h1: string;
  trust1: string;
  trust2Before: string;
  trust2Link: string;
  trust2After: string;
  trust3: string;
  quickTitle: string;
  quickNote: string;
  whatsappValue: string;
  browseText: string;
  guideTitle: string;
  guideText: string;
  guidesTitle: string;
  guidesText: string;
  lead: string;
  repBefore: string;
  repLink: string;
  repAfter: string;
  talkTitle: string;
  talkText: string;
  call: string;
  whatsapp: string;
  email: string;
  selfTitle: string;
  selfText: string;
  browse: string;
  faqs: string;
  formTitle: string;
  formText: string;
  submit: string;
  successTitle: string;
  successBody: string;
  messageLabel: string;
  messagePlaceholder: string;
  whatsappText: string;
  schemaName: string;
  howEyebrow: string;
  howTitle: string;
  howSteps: readonly [{ t: string; d: string }, { t: string; d: string }, { t: string; d: string }];
}

export interface PageMeta {
  title: string;
  description: string;
}

/** The broker guide's card data (same fields as GUIDES_AR entries). */
export interface GuideCardText {
  /** H1 and card title, no " | PLACES". */
  title: string;
  description: string;
  excerpt: string;
  imageAlt: string;
  learn: readonly [string, string, string];
  category: string;
}

/** Labels on the guide layout (GuideLayout). */
export interface GuideUiText {
  home: string;
  guides: string;
  readTime: (minutes: number) => string;
  byline: string;
  published: string;
  updated: string;
  /** Locale for the published/updated date, Western digits. */
  dateLocale: string;
  youllLearn: string;
  contents: string;
  sections: (n: number) => string;
  talk: string;
}

/** Why PLACES page (batch 2): the Arabic block's keys, plus a link label and FAQ. */
export type WhyText = Widen<typeof WHY_AR> & {
  /** "How to choose an office real estate broker in Egypt →" */
  brokerGuideLink: string;
  /** The company profile PDF is English: say so on the button, e.g. "下载公司简介（英文）". */
  downloadNote: string;
  faqTitle: string;
  faqs: FaqItem[];
};

/** Area page labels (batch 2): the Arabic block's keys plus an FAQ title. */
export type LocationLabelsText = Widen<typeof LOC_AR> & { faqTitle: (place: string) => string };

/** The New Cairo area guide text (batch 2), same shape as the Arabic one, plus its FAQ. */
export type LocationContentIntl = Widen<LocationContentAr> & { faqs: FaqItem[] };

/** Batch 2 guides (keys = English slugs). */
export type IntlGuideSlug = "office-rental-prices-cairo-2026" | "how-to-rent-office-cairo" | "foreign-company-office-egypt";

/** /services hub (batch 4, 27 Dec). Service names, descriptions and tags come from `services`. */
export interface ServicesIndexText {
  h1: string;
  intro: string;
  heroAlt: string;
  promise: { title: string; text: string };
  points: [string, string, string];
  talk: string;
  ourServices: string;
  ourServicesLead: string;
  whichTitle: string;
  whichLead: string;
  /** Keyed by service slug (tenant-representation, primary-property …). */
  guidance: Record<string, { situation: string; answer: string }>;
  guideBefore: string;
  guideLink: string;
  ctaTitle: string;
  ctaText: string;
  listName: string;
}

/** /listings hub, its filter bar, "More filters" sheet and map (27 Dec). Same keys as lib/listings-browse-ar.ts. */
export interface BrowseText {
  listings: {
    metaTitle: (page: number) => string;
    metaDescription: string;
    h1: string;
    breadcrumbHome: string;
    breadcrumbListings: string;
    itemListName: string;
    loadingHeading: string;
    dealRent: string;
    dealSale: string;
    dealIncome: string;
    dealAny: string;
    /** Before the area name under the heading ("Area" style label). */
    inWord: string;
    cairo: string;
    matching: (q: string) => string;
    clearAll: string;
    gridView: string;
    listView: string;
    showMap: string;
    mapShort: string;
    hideMap: string;
    sortAria: string;
    sortLabel: string;
    sort: { newest: string; "price-low": string; "price-high": string; "area-large": string; "area-small": string };
    loadFailed: string;
    tryLater: string;
    emptyTitle: string;
    emptyText: string;
    clearAllFilters: string;
    browseAll: string;
    pagesAria: string;
    previous: string;
    next: string;
    page: (n: number) => string;
    byArea: string;
    officesIn: (place: string) => string;
  };
  filters: {
    searchPlaceholder: string;
    searchAria: string;
    clearSearch: string;
    deal: string;
    location: string;
    size: string;
    budget: string;
    any: string;
    allLocations: string;
    deals: { Rent: string; Sale: string; "Income Property": string };
    upTo: (v: string) => string;
    orMore: (v: string) => string;
    sqm: string;
    areaHeading: string;
    min: string;
    max: string;
    minAreaAria: string;
    maxAreaAria: string;
    budgetLockedAria: string;
    pickDealFirst: string;
    moreFilters: string;
    reset: string;
    transaction: string;
    subtype: string;
    handover: string;
    budgetHint: string;
    budgetCurrencyAria: string;
    currency: { EGP: string; USD: string };
    currencyName: { EGP: string; USD: string };
    budgetLabel: { rent: string; sale: string };
    example: (v: string) => string;
    minBudgetAria: (label: string, cur: string) => string;
    maxBudgetAria: (label: string, cur: string) => string;
  };
  map: {
    priceOnRequest: string;
    from: (amount: string, currency: string) => string;
    noMappedTitle: string;
    noMappedText: string;
    closePreview: string;
    projectsHere: (n: number) => string;
    project: string;
    seeThisUnit: string;
    seeUnitsIn: (n: number, project: string) => string;
    officesIn: (n: number, project: string) => string;
    officesInProjects: (n: number, projects: number) => string;
    units: (n: number) => string;
    unitsAvailable: (n: number) => string;
    unitsAvailablePlain: string;
    projectsHerePlain: string;
    seeUnitsInPlain: (project: string) => string;
    projects: (n: number) => string;
  };
}

export interface IntlText {
  lang: IntlLang;
  /** Place names as readers of this language write them. */
  places: Record<PlaceSlug, string>;
  ui: UiText;
  leadForm: LeadFormText;
  requirements: RequirementsText;
  cookie: CookieText;
  notFound: NotFoundText;
  listing: ListingText;
  detail: ListingDetailText;
  deal: DealText;
  home: HomeText;
  /** The five services, same order and links as the English explorer. */
  services: readonly [ServiceCardText, ServiceCardText, ServiceCardText, ServiceCardText, ServiceCardText];
  serviceUi: ServiceUiText;
  servicesIndex: ServicesIndexText;
  browse: BrowseText;
  tenantRepCallout: Record<TenantRepVariant, TenantRepCalloutText>;
  tenantRep: TenantRepPageText;
  /** Hero line + image alt for the five service pages (English paths as keys). */
  serviceHeroes: Record<string, { line: string; imageAlt: string }>;
  dealPages: DealPagesText;
  contact: ContactText;
  brokerGuide: GuideCardText;
  /** Batch 2 guides: card/H1 text per guide (the body is in pages/guides/{lang}/). */
  guides: Record<IntlGuideSlug, GuideCardText>;
  guideUi: GuideUiText;
  /** Why PLACES page (batch 2). */
  why: WhyText;
  /** Area page labels and the New Cairo area guide (batch 2). */
  location: LocationLabelsText;
  newCairo: LocationContentIntl;
  /** Meta for the build-rendered pilot pages, keyed by English path. */
  pageMeta: {
    "/services/tenant-representation": PageMeta;
    "/contact": PageMeta;
    "/guides/how-to-choose-office-broker-egypt": PageMeta;
    "/guides/office-rental-prices-cairo-2026": PageMeta;
    "/guides/how-to-rent-office-cairo": PageMeta;
    "/guides/foreign-company-office-egypt": PageMeta;
    "/why-places": PageMeta;
    "/services": PageMeta;
    /** Rendered per request (server/seo/render-intl.ts). */
    "/locations/new-cairo": PageMeta;
  };
  /** One line, shown near every form: the team can reply in this language. */
  replyNote: string;
  /** Label for the team's lead email ("Chinese page, reply in Chinese"). English. */
  leadTag: string;
  /** Skip link for keyboard users ("Skip to content"). */
  skipToContent: string;
}
