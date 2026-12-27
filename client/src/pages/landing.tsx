import { tint } from "@/lib/tints";
import { useMemo, useState } from "react";
import { CustomerStoriesBand } from "@/components/CustomerStoryCards";
import { Link, useLocation, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ChevronRight, HelpCircle, MapPin } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { ListingCard } from "@/components/listings/ListingCard";
import { FaqAccordionList } from "@/components/FaqAccordionList";
import { supabase, type Listing } from "@/lib/supabase";
import { LOCATION_CONTENT } from "@/lib/location-content";
import { advisorLine, areaWhy, areaWhyHeading } from "@/lib/area-why";
import { TopProjects } from "@/components/TopProjects";
import { AreaMapSection } from "@/components/AreaMapSection";
import { areaPhoto } from "@/lib/area-visuals";
import { ServiceHero } from "@/components/service-page";
import { RequirementsTrigger } from "@/components/RequirementsForm";
import { useDocumentMeta } from "@/lib/use-document-meta";
import {
  DEALS,
  LANDING_LOCATIONS,
  LANDING_MIN_UNITS,
  eligibleLandingPages,
  findLanding,
  landingCopy,
  landingHeading,
  landingPath,
  landingProjects,
  medianLabel,
  landingRows,
  landingStats,
  priceGuide,
  type DealSlug,
} from "@/lib/landing-pages";
import { PriceGuideSection } from "@/components/PriceGuide";
import { landingFaqTopics } from "@/lib/landing-related";
import { beforeGuidesAr } from "@/lib/guides-ar";
import NotFound from "@/pages/not-found";
import { TYPE_LANDINGS, typeLandingPath } from "@/lib/type-landings";
import { TenantRepCallout } from "@/components/TenantRepCallout";
import { FadeInSection } from "@/components/ui/fade-in-section";
import { ListingCardAr } from "@/components/listings/ListingCardAr";
import { arabicPath, builtInIntl, englishPath, langOfPath, localHref, pathIn } from "@/lib/i18n";
import { ListingCardIntl } from "@/components/listings/ListingCardIntl";
import { intlText, landingCopyIntl, medianLabel as medianLabelIntl, placeName } from "@/lib/intl";
import type { PlaceSlug } from "@/lib/intl/types";
import { areaAr, projectNameAr } from "@/lib/listing-text-ar";
import { CAIRO_AR, FAQ_TOPIC_LABELS_AR, areaCopyAr, dealHeadingAr, kindAr, medianLabelAr, projectLineAr } from "@/lib/landing-pages-ar";

const SITE = "https://places-egy.com";
const BATCH = 24;
const CARD_FIELDS =
  "id,title,transaction_type,property_type,subtype,developer,project,location,location_area,price,currency,area_sqm,furnishing,images,rental_status,rental_end,updated_at,price_per_meter,maintenance_fees,maintenance_status,floor,parking,delivery_date";

// /rent/{location}, /buy/{location}, /income-property/{location}.
// The server renders the same copy for crawlers (server/seo/render.ts).
// Arabic twins (/ar/rent/{location} …, 29 Nov): same template and live data,
// Arabic text from landing-pages-ar.ts.
export default function LandingPage() {
  const [rawPath] = useLocation();
  const lang = langOfPath(rawPath);
  const isAr = lang === "ar";
  // Chinese and Turkish twins (14 Dec): same template, text from lib/intl.
  const intl = intlText(lang);
  const D = intl?.dealPages;
  const path = englishPath(rawPath);
  const L = (enPath: string) => localHref(enPath, lang);
  const { location: locSlug } = useParams<{ location: string }>();
  const dealSlug = path.split("/")[1] as DealSlug;
  const deal = DEALS[dealSlug];
  const loc = findLanding(locSlug);
  // Street pages (90th Street) sit inside an area: its photo, guide and data.
  const areaSlug = loc?.parent ?? loc?.slug ?? "";
  const areaLoc = LANDING_LOCATIONS.find((l) => l.slug === areaSlug);
  const content = loc ? LOCATION_CONTENT[areaSlug] : undefined;
  const [shown, setShown] = useState(BATCH);

  // This location's listings (all deal types, for the sibling links), card
  // fields only: no descriptions, which keeps the download small on mobile.
  const { data: all = [], isLoading, isError, refetch, isFetching } = useQuery<Listing[]>({
    queryKey: ["landing-inventory", areaLoc?.name],
    // A dropped connection retries, and never turns the page into a 404.
    retry: 2,
    enabled: !!loc && !!areaLoc,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from<Listing>("listings")
        .select(CARD_FIELDS)
        .eq("is_test", false)
        .eq("property_type", "admin")
        .eq("location", areaLoc!.name)
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const rows = useMemo(() => (deal && loc ? landingRows(all, dealSlug, loc) : []), [all, deal, dealSlug, loc]);
  const copy = useMemo(() => (deal && loc ? landingCopy(dealSlug, loc, landingStats(rows, loc.name)) : null), [deal, dealSlug, loc, rows]);
  const copyAr = useMemo(() => (isAr && deal && loc ? areaCopyAr(dealSlug, loc.slug, landingStats(rows, loc.name)) : null), [isAr, deal, dealSlug, loc, rows]);
  const copyIntl = useMemo(
    () => (intl && deal && loc ? landingCopyIntl(intl.lang, dealSlug, loc.slug as PlaceSlug, landingStats(rows, loc.name)) : null),
    [intl, deal, dealSlug, loc, rows],
  );
  const areaName = loc ? (intl ? placeName(intl.lang, loc.slug) : isAr ? areaAr(loc.slug) : loc.name) : "";
  const localCopy = intl ? copyIntl : isAr ? copyAr : copy;
  // Other deals here, then (same deal) the street pages inside this area or the area a street page sits in.
  const siblings = useMemo(
    () =>
      loc
        ? eligibleLandingPages(all).filter(
            (p) =>
              (p.loc.slug === loc.slug && p.deal !== dealSlug) ||
              (p.deal === dealSlug && (p.loc.parent === loc.slug || p.loc.slug === loc.parent)),
          )
        : [],
    [all, loc, dealSlug],
  );
  const pagePath = deal && loc ? landingPath(dealSlug, loc.slug) : path;
  const projects = useMemo(() => (loc ? landingProjects(rows, loc.name) : []), [rows, loc]);
  const guide = useMemo(() => (rows.length ? priceGuide(rows) : null), [rows]);
  const heroMedian = useMemo(() => {
    if (!loc) return null;
    const st = landingStats(rows, loc.name);
    return st.perSqm ? (intl ? medianLabelIntl(intl.lang, dealSlug, st.perSqm[1]) : isAr ? medianLabelAr(dealSlug, st.perSqm[1]) : medianLabel(dealSlug, st.perSqm[1])) : null;
  }, [rows, loc, dealSlug, isAr, intl]);
  // Arabic pages: the Arabic guides (there is no Arabic FAQ section).
  const faqTopics = deal ? (D ? D.beforeLinks(dealSlug) : isAr ? beforeGuidesAr(dealSlug) : landingFaqTopics(dealSlug)) : [];

  useDocumentMeta({
    title: localCopy?.title ?? "Offices | PLACES",
    description: localCopy?.description ?? "",
    url: `${SITE}${intl ? pathIn(pagePath, lang) : isAr ? arabicPath(pagePath) : pagePath}`,
    image: content ? `${SITE}${content.heroImage}` : undefined,
  });

  if (!deal || !loc) return <NotFound />;
  if (intl && !builtInIntl(path)) return <NotFound />;
  const failed = isError && all.length === 0;
  if (!isLoading && !failed && rows.length < LANDING_MIN_UNITS) return <NotFound />;

  const h1 = D ? copyIntl?.h1 ?? D.heading(dealSlug, areaName) : isAr ? copyAr?.h1 ?? dealHeadingAr(dealSlug, areaName) : landingHeading(dealSlug, loc);
  const at = loc.at ?? `in ${loc.name}`;
  const areaTitle = intl ? placeName(intl.lang, areaSlug) : isAr ? areaAr(areaSlug) : areaLoc?.name ?? loc.name;
  // Heading for another deal type / place in this page's language (Arabic and Chinese/Turkish twins).
  const headingIn = (d: DealSlug, place: string) => (D ? D.heading(d, place) : dealHeadingAr(d, place));
  const cairoName = intl ? intl.places.cairo : CAIRO_AR;
  const formTag = isAr ? " (AR)" : intl ? ` (${lang.toUpperCase()})` : "";
  const txWordAr = dealSlug === "rent" ? "مكاتب للإيجار" : dealSlug === "buy" ? "مكاتب للبيع" : "عقارات مدرة للدخل";
  const T = D
    ? {
        home: D.home,
        send: D.send,
        promiseFallback: D.promiseFallback,
        points: [...D.points(dealSlug)],
        more: (_n: number) => D.more,
        projects: D.projects(dealSlug, areaName),
        faqs: D.faqsTitle(h1),
        explore: D.explore(areaTitle),
        guide: D.guide(areaTitle),
        guideSub: D.guideSub,
        allAreas: D.allAreas(dealSlug),
        before: D.before(dealSlug),
        beforeSub: D.beforeSub,
        cantFind: D.cantFind,
        tellUs: D.tellUs,
        shortlist: D.shortlist,
      }
    : isAr
    ? {
        home: "الرئيسية",
        send: "أرسل طلبك",
        promiseFallback: "الأسعار في صفحة كل وحدة.",
        points: ["قارن المشروعات والأسعار", "احجز معاينة لأي مكتب", dealSlug === "rent" ? "وسيط عقاري مجاني للشركات" : "استشارة قبل الشراء"],
        more: (_n: number) => "عرض المزيد",
        projects: `أكثر المشروعات بها ${txWordAr} في ${areaName}`,
        faqs: `أسئلة شائعة عن ${h1}`,
        explore: `اكتشف المزيد في ${areaTitle}`,
        guide: `دليل منطقة ${areaTitle}`,
        guideSub: "المشروعات والمطورون وتكلفة المكاتب هنا",
        allAreas: `${dealHeadingAr(dealSlug, CAIRO_AR)}، كل المناطق`,
        before: dealSlug === "rent" ? "قبل أن توقّع عقد الإيجار" : "قبل أن تشتري",
        beforeSub: "إجابات مباشرة من أدلة PLACES",
        cantFind: "لم تجد المساحة المناسبة؟",
        tellUs: "قل لنا المساحة والميزانية",
        shortlist: "وسنرسل لك قائمة مختصرة.",
      }
    : null;

  return (
    <div className="min-h-screen flex flex-col font-sans bg-background" lang={isAr ? "ar" : undefined}>
      {/* Breadcrumb, ItemList and FAQPage JSON-LD come from the server render
          (server/seo/render.ts); adding them here would duplicate them. */}
      <Navbar />
      <main className="flex-1">

      {/* Same split hero as the service pages and the /rent hub. */}
      <ServiceHero
        crumbs={
          T
            ? [
                { name: T.home, href: L("/") },
                { name: headingIn(dealSlug, cairoName), href: L(`/${dealSlug}`) },
                ...(loc.parent ? [{ name: areaTitle, href: L(landingPath(dealSlug, loc.parent)) }] : []),
                { name: areaName },
              ]
            : [
                { name: "Home", href: "/" },
                { name: deal.heading("Cairo"), href: `/${dealSlug}` },
                ...(loc.parent && areaLoc ? [{ name: areaLoc.name, href: landingPath(dealSlug, loc.parent) }] : []),
                { name: loc.name },
              ]
        }
        title={h1}
        intro={T ? (intl ? copyIntl : copyAr)?.intro[0] ?? "" : copy ? copy.intro[0] : `Every available ${deal.label === "as income properties" ? "income property" : `office ${deal.label}`} ${at}.`}
        primary={{
          label: T ? T.send : "Send us your requirements",
          href: L("/contact"),
          form: { intent: dealSlug === "rent" ? "rent" : dealSlug === "buy" ? "buy" : "invest", pageName: landingHeading(dealSlug, loc) + formTag },
        }}
        image={areaPhoto(areaSlug).image}
        imageAlt={isAr || intl ? h1 : areaPhoto(areaSlug).alt}
        promise={
          T
            ? { title: rows.length ? (D ? D.kind(dealSlug) : kindAr(dealSlug)) : h1, text: heroMedian ? `${heroMedian}${intl?.lang === "zh" ? "。" : "."}` : T.promiseFallback }
            : {
                title: rows.length ? (dealSlug === "income-property" ? "Income properties" : `Offices ${deal.label}`) : h1,
                text: heroMedian ? `${heroMedian.charAt(0).toUpperCase()}${heroMedian.slice(1)}.` : `Prices on each listing.`,
              }
        }
        points={
          T
            ? T.points
            : [
                "Compare projects and prices",
                "Book a viewing on any office",
                dealSlug === "rent" ? "Free tenant representation" : "Advice before you buy",
              ]
        }
      />

      {/* Tenant representation (rent pages only) */}
      {dealSlug === "rent" && (
        <section className="pb-10">
          <div className="container mx-auto px-6 md:px-10 max-w-6xl">
            <FadeInSection><TenantRepCallout variant="rent" lang={lang} /></FadeInSection>
          </div>
        </section>
      )}

      {/* Units */}
      <section id="units" className="py-8 bg-secondary/40 scroll-mt-24">
        <div className="container mx-auto px-6 md:px-10 max-w-6xl">
          {/* The visible title only repeated the page's H1 (2 Dec): kept for
              screen readers so the listings still have a section heading. */}
          <h2 className="sr-only">{localCopy?.listHeading ?? h1}</h2>
          {failed ? (
            <div className="rounded-2xl bg-surface p-8 text-center">
              <p className="text-muted-foreground mb-4">
                {D ? D.loadError : isAr ? "تعذر تحميل الوحدات. تحقق من الاتصال وحاول مرة أخرى." : "We couldn't load the offices. Check your connection and try again."}
              </p>
              <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
                {D ? D.tryAgain : isAr ? "حاول مرة أخرى" : "Try again"}
              </Button>
            </div>
          ) : isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-2xl bg-surface h-80 animate-pulse" />
              ))}
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {rows.slice(0, shown).map((listing) =>
                  intl ? <ListingCardIntl key={listing.id} listing={listing} lang={intl.lang} /> : isAr ? <ListingCardAr key={listing.id} listing={listing} /> : <ListingCard key={listing.id} listing={listing} hideSubtype />,
                )}
              </div>
              {shown < rows.length && (
                <div className="mt-10 flex justify-center">
                  <Button variant="outline" className="bg-transparent border-primary/20 hover:bg-surface rounded-full px-8" onClick={() => setShown((n) => n + BATCH)}>
                    {T ? T.more(rows.length - shown) : "Show more"}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Projects with the most units — live counts and medians; each links to its project page (20 Dec). */}
      <TopProjects
        heading={T ? T.projects : `Projects with the most ${dealSlug === "rent" ? "offices for rent" : dealSlug === "buy" ? "offices for sale" : "income properties"} ${at}`}
        projects={projects}
        name={(p) => (isAr ? projectNameAr(p.name) : p.name)}
        line={(p) =>
          intl
            ? p.median ? medianLabelIntl(intl.lang, dealSlug, p.median) : D!.unitsAvailable
            : isAr
            ? projectLineAr(dealSlug, p.count, p.median)
            : p.median ? `${medianLabel(dealSlug, p.median).charAt(0).toUpperCase()}${medianLabel(dealSlug, p.median).slice(1)}` : "Units available"
        }
        href={(p) => (p.page ? L(p.page) : null)}
        fallbackImage={() => areaPhoto(areaSlug).image}
      />

      {/* Why companies (rent) or investors (buy, income) pick the area, the
          units on a map, and an advisor's number (20 Dec). EN + AR only: the
          reasons have no Chinese/Turkish text yet. */}
      {!intl && content && (
        <AreaMapSection
          heading={areaWhyHeading(dealSlug, areaTitle, isAr)}
          why={areaWhy(areaSlug, dealSlug, isAr)}
          listings={rows as Listing[]}
          isAr={isAr}
          source={`area_page_${dealSlug}`}
          advisorTitle={advisorLine(dealSlug, areaTitle, isAr)}
        />
      )}

      {/* What offices cost by finishing and size (5 Dec) */}
      <FadeInSection>
        <PriceGuideSection deal={dealSlug} guide={guide} place={areaName} at={isAr || intl ? undefined : at} isAr={isAr} intl={intl?.lang} />
      </FadeInSection>

      {/* FAQs */}
      {localCopy && (
        <section className="py-12">
          <FadeInSection className="container mx-auto px-6 md:px-10 max-w-6xl">
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-primary flex items-center gap-3 mb-6">
              <HelpCircle className="w-6 h-6 md:w-7 md:h-7 text-accent shrink-0" />
              <span>{T ? T.faqs : `FAQs About ${copy!.h1}`}</span>
            </h2>
            <FaqAccordionList faqs={localCopy!.faqs} />
          </FadeInSection>
        </section>
      )}

      {/* Keep exploring: the area guide (with the other deals here) and the
          questions to settle first, instead of rows of pills. The same links
          feed Google's view of the area and FAQ pages. */}
      <section className="py-16 md:py-24">
        <FadeInSection className="container mx-auto px-6 md:px-10 max-w-6xl">
          <h2 className="text-3xl md:text-[2.5rem] font-serif font-bold leading-[1.1] tracking-[-0.02em] text-primary">
            {T ? T.explore : `Keep exploring ${areaTitle}`}
          </h2>
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {/* The area guide, as a picture, with the other deals here under it */}
            <div className="flex flex-col gap-4">
              <Link href={L(`/locations/${areaSlug}`)} className="group flex flex-col rounded-2xl lg:flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                {/* 25 Dec: the photo as it is, title and line under it (no dark wash). */}
                <span className="relative block overflow-hidden rounded-2xl bg-muted aspect-[4/3] lg:aspect-auto lg:flex-1 lg:min-h-[15rem]">
                  <img
                    src={areaPhoto(areaSlug).image}
                    alt={isAr || intl ? (T?.guide ?? "") : areaPhoto(areaSlug).alt}
                    width={800}
                    height={600}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out md:group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:md:group-hover:scale-100"
                  />
                </span>
                <span className="mt-4 flex items-center justify-between gap-3 text-xl md:text-2xl font-serif font-bold text-primary">
                  {T ? T.guide : `${areaTitle} area guide`}
                  <ArrowRight className="h-5 w-5 shrink-0 text-accent transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
                </span>
                <span className="mt-1 block text-sm md:text-base text-muted-foreground">{T ? T.guideSub : "Projects, developers and what offices cost here"}</span>
              </Link>
              <ul className="flex flex-col gap-2">
                {siblings.map((p, i) => (
                  <li key={p.path}>
                    <Link href={L(p.path)} className={`group flex items-center justify-between gap-3 rounded-xl ${tint(i)} px-4 py-3 text-base font-semibold text-primary hover:text-accent transition-colors`}>
                      <span>
                        {intl ? D!.heading(p.deal, placeName(intl.lang, p.loc.slug)) : isAr ? dealHeadingAr(p.deal, areaAr(p.loc.slug)) : landingHeading(p.deal, p.loc)}
                      </span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-accent transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" aria-hidden />
                    </Link>
                  </li>
                ))}
                {/* Office-type pages (19 Dec), rent only, EN + AR. */}
                {dealSlug === "rent" &&
                  !intl &&
                  TYPE_LANDINGS.map((t, i) => (
                    <li key={t.slug}>
                      <Link href={L(typeLandingPath(t.slug))} className={`group flex items-center justify-between gap-3 rounded-xl ${tint(siblings.length + i)} px-4 py-3 text-base font-semibold text-primary hover:text-accent transition-colors`}>
                        <span>{isAr ? t.h1.ar : t.h1.en}</span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-accent transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" aria-hidden />
                      </Link>
                    </li>
                  ))}
                <li>
                  <Link href={L(`/${dealSlug}`)} className={`group flex items-center justify-between gap-3 rounded-xl ${tint(2)} px-4 py-3 text-base font-semibold text-primary hover:text-accent transition-colors`}>
                    <span>{T ? T.allAreas : `${deal.heading("Cairo")}, all areas`}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-accent transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" aria-hidden />
                  </Link>
                </li>
              </ul>
            </div>

            {/* The questions to settle first, as plain questions */}
            <div className="rounded-2xl bg-surface p-6 md:p-7 text-primary">
              <h3 className="text-xl font-serif font-bold text-primary">{T ? T.before : `Before you ${dealSlug === "rent" ? "sign a lease" : "buy"}`}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{T ? T.beforeSub : "Straight answers from our FAQ"}</p>
              <ul className="mt-4">
                {faqTopics.map((t) => (
                  <li key={t.path}>
                    <Link href={L(t.path)} className="group flex items-center justify-between gap-3 py-3 text-base font-semibold text-primary hover:text-accent transition-colors">
                      <span>{t.label}</span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-accent transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-muted-foreground">
                {T ? T.cantFind : "Can't find the right space?"}{" "}
                <RequirementsTrigger button="cant_find_link" config={{ intent: dealSlug === "rent" ? "rent" : dealSlug === "buy" ? "buy" : "invest", pageName: landingHeading(dealSlug, loc) + formTag }} fallbackHref={L("/contact")}>
                  <span className="font-semibold text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-accent">{T ? T.tellUs : "Tell us your size and budget"}</span>
                </RequirementsTrigger>{" "}
                {T ? T.shortlist : "and we'll send a shortlist."}
              </p>
            </div>
          </div>
        </FadeInSection>
      </section>

      {loc && !intl && <CustomerStoriesBand filter={{ area: areaSlug }} />}

      </main>
      <Footer />
    </div>
  );
}
