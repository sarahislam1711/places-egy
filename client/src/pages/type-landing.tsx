import { tint } from "@/lib/tints";
import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ChevronRight, HelpCircle, MapPin } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { ListingCard } from "@/components/listings/ListingCard";
import { ListingCardAr } from "@/components/listings/ListingCardAr";
import { FaqAccordionList } from "@/components/FaqAccordionList";
import { TenantRepCallout } from "@/components/TenantRepCallout";
import { FadeInSection } from "@/components/ui/fade-in-section";
import { PriceGuideSection } from "@/components/PriceGuide";
import { RequirementsTrigger } from "@/components/RequirementsForm";
import { supabase, type Listing } from "@/lib/supabase";
import { useDocumentMeta } from "@/lib/use-document-meta";
import { LANDING_MIN_UNITS, landingStats, medianFigure, priceGuide } from "@/lib/landing-pages";
import { CAIRO_AR, dealHeadingAr, medianFigureAr } from "@/lib/landing-pages-ar";
import { areaPhoto } from "@/lib/area-visuals";
import { areaAr } from "@/lib/listing-text-ar";
import { GUIDES } from "@/lib/guides";
import { GUIDES_AR } from "@/lib/guides-ar";
import { arabicPath, englishPath, langOfPath, localHref } from "@/lib/i18n";
import { TYPE_GUIDES, TYPE_LANDINGS, findTypeLanding, typeAreas, typeCopy, typeCopyAr, typeLandingPath, typeMedianLabel, typeRows } from "@/lib/type-landings";
import NotFound from "@/pages/not-found";

const SITE = "https://places-egy.com";
const BATCH = 24;
// Same fields and cache key as the /rent hub, so moving between them is instant.
const CARD_FIELDS =
  "id,title,transaction_type,property_type,subtype,developer,project,location,location_area,price,currency,area_sqm,furnishing,images,rental_status,rental_end,updated_at,price_per_meter,maintenance_fees,maintenance_status,floor,parking,delivery_date";

// /rent/small-offices and /rent/furnished-offices (+ /ar twins), 19 Dec.
// Same layout as the /rent hub: hero with the live market, areas, listings,
// price guide, FAQs. The server renders the same copy for crawlers
// (renderTypeLanding in server/seo/render.ts).
export default function TypeLandingPage() {
  const [rawPath] = useLocation();
  const lang = langOfPath(rawPath);
  const isAr = lang === "ar";
  const path = englishPath(rawPath);
  const type = findTypeLanding(path.split("/")[2]);
  const L = (enPath: string) => localHref(enPath, lang);
  const [shown, setShown] = useState(BATCH);

  const { data: all = [], isLoading, isError, refetch, isFetching } = useQuery<Listing[]>({
    queryKey: ["deal-hub-inventory"],
    retry: 2,
    enabled: !!type,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from<Listing>("listings")
        .select(CARD_FIELDS)
        .eq("is_test", false)
        .eq("property_type", "admin")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const rows = useMemo(() => (type ? typeRows(all, type) : []), [all, type]);
  const stats = useMemo(() => (rows.length ? landingStats(rows, "Cairo") : null), [rows]);
  const areas = useMemo(() => (type && rows.length ? typeAreas(all, type) : []), [all, type, rows.length]);
  const copy = useMemo(
    () => (type && stats ? (isAr ? typeCopyAr(type, stats, areas) : typeCopy(type, stats, areas)) : null),
    [type, stats, areas, isAr],
  );
  const guide = useMemo(() => (rows.length ? priceGuide(rows) : null), [rows]);

  const h1 = type ? (isAr ? type.h1.ar : type.h1.en) : "";
  useDocumentMeta({
    title: copy?.title ?? `${h1} | PLACES`,
    description: copy?.description ?? "",
    url: `${SITE}${isAr ? arabicPath(path) : path}`,
  });

  if (!type) return <NotFound />;
  const failed = isError && all.length === 0;
  if (!isLoading && !failed && rows.length < LANDING_MIN_UNITS) return <NotFound />;

  const small = type.slug === "small-offices";
  const other = TYPE_LANDINGS.find((t) => t.slug !== type.slug)!;
  const rentHub = isAr ? dealHeadingAr("rent", CAIRO_AR) : "Offices for Rent in Cairo";
  const medianValue = stats?.perSqm ? (isAr ? medianFigureAr("rent", stats.perSqm[1]) : medianFigure("rent", stats.perSqm[1]).replace(/^EGP\s*/, "")) : stats ? "—" : null;
  const heroStats: Array<{ label: string; value: string | null }> = [
    { label: isAr ? "متوسط إيجار المتر شهريًا (ج.م)" : "EGP median rent per m² a month", value: medianValue },
    { label: isAr ? "المساحات المتاحة (م²)" : "m² sizes available", value: stats && stats.areaMin && stats.areaMax ? `${stats.areaMin.toLocaleString("en-US")}–${stats.areaMax.toLocaleString("en-US")}` : stats ? "—" : null },
  ];
  const guides = TYPE_GUIDES[type.slug]
    .map((slug) => ({ path: `/guides/${slug}`, label: isAr ? GUIDES_AR[slug]?.title : GUIDES.find((g) => g.slug === slug)?.title }))
    .filter((g): g is { path: string; label: string } => !!g.label);
  const formName = `${type.h1.en}${isAr ? " (AR)" : ""}`;

  return (
    <div className="min-h-screen flex flex-col font-sans bg-background" lang={isAr ? "ar" : undefined}>
      {/* Breadcrumb, ItemList and FAQPage JSON-LD come from the server render. */}
      <Navbar />
      <main className="flex-1">
        <section className="pt-28 md:pt-36 pb-12 md:pb-16">
          <div className="container mx-auto px-6 md:px-10 max-w-6xl grid lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-16 items-center">
            <div>
              <nav className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground mb-8" aria-label="Breadcrumb">
                <Link href={L("/")} className="hover:text-primary transition-colors">{isAr ? "الرئيسية" : "Home"}</Link>
                <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden />
                <Link href={L("/rent")} className="hover:text-primary transition-colors">{rentHub}</Link>
                <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden />
                <span className="text-primary font-medium" aria-current="page">{isAr ? type.label.ar : type.label.en}</span>
              </nav>
              <h1 className="text-4xl md:text-[3.6rem] font-serif font-bold text-primary leading-[1.04] tracking-[-0.03em] text-balance">{h1}</h1>
              <p className="mt-6 text-lg md:text-xl text-muted-foreground leading-relaxed max-w-xl">{copy?.intro}</p>
              <div data-cta-row className="mt-9 flex flex-wrap items-center gap-3">
                <a href="#offices">
                  <Button size="lg" className="bg-accent hover:bg-accent/90 text-white font-semibold px-7 h-13 text-base">
                    {isAr ? "تصفح المكاتب" : "See the offices"} <ArrowRight className="ms-2 w-4 h-4 rtl:rotate-180" />
                  </Button>
                </a>
                <RequirementsTrigger button="page_top" config={{ intent: "rent", pageName: formName }} fallbackHref={L("/contact")}>
                  <Button size="lg" variant="outline" className="bg-transparent text-primary border-primary/20 hover:border-primary/50 hover:bg-surface font-semibold px-7 h-13 text-base">
                    {isAr ? "أرسل طلبك" : "Send us your requirements"}
                  </Button>
                </RequirementsTrigger>
              </div>
            </div>

            <div className="rounded-3xl bg-surface text-primary p-7 md:p-10">
              <h2 className="text-xl md:text-2xl font-serif font-bold text-primary">{copy?.promise ?? h1}</h2>
              <dl className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-8">
                {heroStats.map((st) => (
                  <div key={st.label} className="flex flex-col-reverse justify-end gap-1">
                    <dt className="text-sm text-muted-foreground leading-snug">{st.label}</dt>
                    <dd className="font-serif text-3xl md:text-[2.6rem] font-bold leading-none tracking-[-0.03em] text-primary whitespace-nowrap">
                      {st.value ? <span dir="ltr" className="inline-block">{st.value}</span> : <span className="inline-block h-9 w-24 rounded bg-primary/10 animate-pulse align-middle" />}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-8 text-sm text-muted-foreground">
                {small
                  ? isAr ? "نحو 9 م² للشخص في المكتب المفتوح." : "About 9 m² per person in an open-plan office."
                  : isAr ? "جاهزة للانتقال دون أعمال تجهيز." : "Ready to move into, no fit-out needed."}
              </p>
            </div>
          </div>
        </section>

        {/* By area */}
        <section id="areas" className="py-10 scroll-mt-24">
          <div className="container mx-auto px-6 md:px-10 max-w-6xl">
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-primary flex items-center gap-3 mb-8">
              <MapPin className="w-6 h-6 md:w-7 md:h-7 text-accent shrink-0" />
              <span>{copy?.areasHeading ?? h1}</span>
            </h2>
            {areas.length ? (
              <ul className="grid auto-rows-fr grid-cols-2 lg:grid-cols-3 gap-3 md:gap-5">
                {areas.map((a, i) => (
                  <li key={a.slug} className="flex">
                    <Link
                    href={L(a.path)}
                    className={`group flex w-full flex-col rounded-2xl ${tint(i)} p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
                  >
                    <span className="block aspect-[4/3] sm:aspect-[16/9] overflow-hidden rounded-xl bg-muted">
                      <img
                        src={areaPhoto(a.slug).image}
                        alt=""
                        aria-hidden
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out md:group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:md:group-hover:scale-100"
                      />
                    </span>
                    <span className="flex flex-1 flex-col gap-1.5 px-2 pt-3 pb-2 md:px-3 md:pt-4 md:pb-3">
                      <span className="flex items-start justify-between gap-2">
                        <span className="text-lg md:text-2xl font-serif font-bold leading-tight text-primary">{isAr ? areaAr(a.slug) : a.name}</span>
                        <ArrowRight className="mt-1 h-4 w-4 md:h-5 md:w-5 shrink-0 text-accent transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
                      </span>
                      <span className="flex flex-col gap-0.5">
                        <span className="text-sm md:text-base font-semibold text-primary">{isAr ? type.label.ar : type.label.en}</span>
                        <span className="text-xs md:text-sm text-primary/70">{a.median ? typeMedianLabel(a.median, isAr) : isAr ? "السعر في صفحة كل وحدة" : "Prices on each listing"}</span>
                      </span>
                    </span>
                  </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-5">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-56 md:h-72 rounded-2xl bg-surface animate-pulse" />
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="pt-4 pb-12">
          <div className="container mx-auto px-6 md:px-10 max-w-6xl">
            <FadeInSection><TenantRepCallout variant="rent" lang={lang} /></FadeInSection>
          </div>
        </section>

        {/* The offices */}
        <section id="offices" className="py-8 bg-secondary/40 scroll-mt-24">
          <div className="container mx-auto px-6 md:px-10 max-w-6xl">
            <h2 className="sr-only">{h1}</h2>
            {failed ? (
              <div className="rounded-2xl bg-surface p-8 text-center">
                <p className="text-muted-foreground mb-4">
                  {isAr ? "تعذر تحميل الوحدات. تحقق من الاتصال وحاول مرة أخرى." : "We couldn't load the offices. Check your connection and try again."}
                </p>
                <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
                  {isAr ? "حاول مرة أخرى" : "Try again"}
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
                  {rows.slice(0, shown).map((listing) => (isAr ? <ListingCardAr key={listing.id} listing={listing} /> : <ListingCard key={listing.id} listing={listing} />))}
                </div>
                {shown < rows.length && (
                  <div className="mt-10 flex justify-center">
                    <Button variant="outline" className="bg-transparent border-primary/20 hover:bg-surface rounded-full px-8" onClick={() => setShown((n) => n + BATCH)}>
                      {isAr ? "عرض المزيد" : "Show more"}
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        <FadeInSection>
          <PriceGuideSection deal="rent" guide={guide} place={isAr ? CAIRO_AR : "Cairo"} isAr={isAr} />
        </FadeInSection>

        {copy && (
          <section className="py-12">
            <FadeInSection className="container mx-auto px-6 md:px-10 max-w-6xl">
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-primary flex items-center gap-3 mb-6">
                <HelpCircle className="w-6 h-6 md:w-7 md:h-7 text-accent shrink-0" />
                <span>{copy.faqsHeading}</span>
              </h2>
              <FaqAccordionList faqs={copy.faqs} />
            </FadeInSection>
          </section>
        )}

        {/* Keep exploring: the other office type and the rent hub, then the guides. */}
        <section className="pt-4 pb-16 md:pb-24">
          <FadeInSection className="container mx-auto px-6 md:px-10 max-w-6xl grid gap-5 lg:grid-cols-2">
            <div>
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-primary mb-6">{isAr ? "مكاتب أخرى للإيجار" : "More offices for rent"}</h2>
              <ul className="flex flex-col gap-2">
                {[
                  { href: L(typeLandingPath(other.slug)), label: isAr ? other.h1.ar : other.h1.en },
                  { href: L("/rent"), label: isAr ? `${rentHub}، كل المناطق` : `${rentHub}, all areas` },
                ].map((l, i) => (
                  <li key={l.href}>
                    <Link href={l.href} className={`group flex items-center justify-between gap-3 rounded-xl ${tint(i)} px-5 py-4 text-base font-semibold text-primary hover:text-accent transition-colors`}>
                      <span>{l.label}</span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-accent transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-surface p-6 md:p-7 text-primary">
              <h2 className="text-xl font-serif font-bold text-primary">{isAr ? "قبل أن توقّع عقد الإيجار" : "Before you sign a lease"}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{isAr ? "إجابات مباشرة من أدلة PLACES" : "Straight answers from the PLACES guides"}</p>
              <ul className="mt-4">
                {guides.map((g) => (
                  <li key={g.path}>
                    <Link href={L(g.path)} className="group flex items-center justify-between gap-3 py-3 text-base font-semibold text-primary hover:text-accent transition-colors">
                      <span>{g.label}</span>
                      <ArrowRight className="h-4 w-4 shrink-0 text-accent transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </FadeInSection>
        </section>
      </main>
      <Footer />
    </div>
  );
}
