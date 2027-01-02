import type { CSSProperties } from "react";
import { Link } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { COMPANY_PROFILE_DOWNLOAD_NAME, COMPANY_PROFILE_HREF } from "@/lib/company-profile";
import { Footer } from "@/components/layout/Footer";
import { CornerSlideMagnet } from "@/components/magnets/CornerSlideMagnet";
import { ClientsStrip } from "@/components/ClientsStrip";
import { Band, CtaBand, SectionHead } from "@/components/service-page";
import { FadeInSection } from "@/components/ui/fade-in-section";
import { ArrowReveal } from "@/components/ui/arrow-reveal";
import { Button } from "@/components/ui/button";
import { SERVICE_COMMON_AR } from "@/lib/services-ar";
import { WIDE_HERO_SIZES, heroSrcSet } from "@/lib/image-url";
import { Award, Building2, ChevronRight, Download, HeartHandshake, MessageCircle, ShieldCheck, TrendingUp, Users } from "lucide-react";
import { SchemaMarkup } from "@/components/SchemaMarkup";
import { aboutPageSchema, breadcrumbSchema, faqSchema } from "@/lib/schema";
import { TEAM, teamId, type TeamMember } from "@/lib/team";
import { useDocumentMeta } from "@/lib/use-document-meta";
import { useLang } from "@/lib/ui-text";
import { intlText } from "@/lib/intl";
import { pathIn } from "@/lib/i18n";
import { FaqAccordionList } from "@/components/FaqAccordionList";
import { AR_PAGE_META, STATIC_PAGE_META } from "@/lib/page-meta";

// Arabic twin /ar/why-places (29 Nov): same page, Arabic text. Team names stay
// as written; titles in Arabic.
export const WHY_AR = {
  home: "الرئيسية",
  crumb: "لماذا PLACES",
  h1: "لماذا PLACES",
  about: [
    "PLACES شركة وساطة عقارية (بروكر) بخبرة عميقة في قطاع واحد: المكاتب الإدارية، بيعًا وإيجارًا واستشارة.",
    "ومن خلال معرفتنا القوية بالسوق وعلاقاتنا الواسعة في القطاع، نساعد المطورين والملاك والمستثمرين والمستأجرين على اتخاذ قرارات واثقة والحصول على أفضل الفرص المتاحة.",
  ],
  focusLine: "نتخصص في المكاتب الإدارية.",
  whoLabel: "نعمل مع",
  who: ["المطورين", "ملاك العقارات", "المستثمرين", "المستأجرين"],
  stepsTitle: "كيف نعمل معك",
  steps: [
    { label: "اختيار الموقع", desc: "تحديد الموقع المثالي لنشاطك." },
    { label: "تحديد العقار", desc: "إيجاد المباني والمساحات المكتبية المناسبة." },
    { label: "التفاوض", desc: "الحصول على أفضل الشروط الممكنة في كل صفقة." },
    { label: "مراجعة العقود", desc: "التأكد من أن الأوراق تحمي مصالحك." },
    { label: "الاستشارات الاستثمارية", desc: "توجيه استراتيجي لأداء الأصل على المدى الطويل." },
  ],
  missionTitle: "نجعل قرار العقار أسهل",
  missionBefore:
    "تقديم خدمات عقارية متخصصة تركز بالكامل على المساحات الإدارية في كل قطاعات السوق. نقدم دعمًا كاملًا لتأمين المساحات المكتبية المناسبة من خلال ",
  missionLink: "الإيجار، حيث نمثل المستأجر",
  missionAfter:
    "، أو الشراء، سواء كان أصلًا مؤجرًا مدرًا للدخل أو وحدة شاغرة لها فرصة استثمارية. ومهمتنا ضمان كفاءة التشغيل مع تعظيم أداء الأصل وقيمته على المدى الطويل.",
  stats: ["عميل سعيد", "سنوات خبرة", "م² إداري مؤجر", "م² إداري مباع"],
  download: "تحميل ملف الشركة",
  pillarsTitle: "ست ركائز ووعد واحد",
  values: [
    { title: "خبرة موثوقة", desc: "سنوات من المعرفة العميقة بالسوق في أهم مناطق الأعمال في مصر." },
    { title: "رؤية استثمارية", desc: "توصيات مبنية على البيانات تساعدك على تعظيم العائد وتقليل المخاطر." },
    { title: "العميل أولًا", desc: "نضع احتياجات نشاطك في قلب كل قرار لنقدم حلولًا مصممة تناسب أهدافك." },
    { title: "شبكة علاقات متميزة", desc: "تثق بنا شركات رائدة مثل talabat وHenkel وBosch وACWA Power، مدعومين بعلاقات عميقة في السوق." },
    { title: "محفظة مختارة", desc: "عقارات منتقاة بعناية في أهم المواقع الاستراتيجية بالقاهرة وخارجها." },
    { title: "دعم متكامل", desc: "من أول بحث حتى إتمام الصفقة، نحن معك في كل خطوة." },
  ],
  teamTitle: "الفريق وراء PLACES",
  teamLead: "مستشارون ووسطاء يعرفون سوق المكاتب الإدارية في مصر من البداية للنهاية.",
  titles: {
    "Co-Founder": "شريك مؤسس",
    "Senior Corporate Consultant": "مستشار أول لقطاع الشركات",
    "Senior Sales Consultant": "مستشار مبيعات أول",
    "Real Estate & Corporate Leasing Consultant": "مستشارة عقارية وإيجارات الشركات",
    "Corporate Consultant": "مستشار لقطاع الشركات",
    "Senior Sales": "مبيعات أول",
    "Real Estate Advisor": "مستشار عقاري",
  } as Record<string, string>,
  ctaTitle: "تريد رأينا في وضعك تحديدًا؟",
  ctaText: "احجز استشارة مجانية لمدة 15 دقيقة مع أحد مستشاري PLACES.",
  ctaButton: "تحدث معنا على واتساب",
  whatsapp: "مرحبًا، أود حجز استشارة لمدة 15 دقيقة مع أحد مستشاري PLACES.",
  schemaName: "لماذا PLACES",
};

const ABOUT_EN = [
  "PLACES is a commercial real estate brokerage with deep expertise in one focused sector: administrative office real estate, including sales, leasing, and consultancy.",
  "Through strong market knowledge and extensive industry relationships, we help developers, property owners, investors, and tenants make confident decisions and secure the best available opportunities.",
];
const WHO_EN = ["Developers", "Property owners", "Investors", "Tenants"];
const STEPS_EN = [
  { label: "Site selection", desc: "Identifying the ideal location for your business." },
  { label: "Property identification", desc: "Sourcing the right buildings and office spaces." },
  { label: "Negotiation", desc: "Securing the best possible terms on every deal." },
  { label: "Contract review", desc: "Making sure paperwork protects your interests." },
  { label: "Investment advisory", desc: "Strategic guidance for long-term asset performance." },
];

const STATS = ["500+", "3+", "250K", "100K"];
const STATS_EN = ["Happy clients", "Years experience", "Admin sqm leased", "Admin sqm sold"];
const TEAM_PHOTO = "/images/places-egy-team.jpg";

function TeamCard({ member, title }: { member: TeamMember; title: string }) {
  return (
    <div id={teamId(member.name)} className="scroll-mt-28">
      <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-muted">
        <img
          src={member.image}
          alt={member.name}
          width={533}
          height={800}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-top"
          style={member.objectPosition ? { objectPosition: member.objectPosition } : undefined}
        />
      </div>
      <h3 className="mt-4 text-base md:text-lg font-serif font-bold leading-tight text-primary">{member.name}</h3>
      <p className="mt-1 text-sm leading-snug text-muted-foreground">{title}</p>
    </div>
  );
}

export default function WhyPlaces() {
  const { isAr, lang, href: L } = useLang();
  // Chinese and Turkish (batch 2, 14 Dec): text from lib/intl.
  const intl = intlText(lang);
  const I = intl?.why ?? null;
  const A = isAr ? WHY_AR : I;
  const selfPath = intl ? pathIn("/why-places", lang) : isAr ? "/ar/why-places" : "/why-places";
  useDocumentMeta(
    intl
      ? { ...intl.pageMeta["/why-places"], url: `https://places-egy.com${selfPath}` }
      : A
      ? AR_PAGE_META["/ar/why-places"]
      : STATIC_PAGE_META["/why-places"],
  );
  const valuesEn = [
    {
      icon: ShieldCheck,
      title: "Trusted Expertise",
      desc: "Years of deep market knowledge across Egypt's most prestigious business districts.",
    },
    {
      icon: TrendingUp,
      title: "Investment Insight",
      desc: "Data-driven recommendations that help you maximize returns and minimize risk.",
    },
    {
      icon: Users,
      title: "Client-First Approach",
      desc: "We place your business needs at the core of every decision to ensure tailor-made solutions that align with your goals.",
    },
    {
      icon: Award,
      title: "Premium Network",
      desc: "Trusted by leading companies like talabat, Henkel, Bosch, and ACWA Power, backed by deep market relationships.",
    },
    {
      icon: Building2,
      title: "Curated Portfolio",
      desc: "Hand-picked properties across the most strategic locations in Cairo and beyond.",
    },
    {
      icon: HeartHandshake,
      title: "End-to-End Support",
      desc: "From initial search to final transaction, we're with you every step of the way.",
    },
  ];
  const values = A ? valuesEn.map((v, i) => ({ ...v, ...A.values[i] })) : valuesEn;

  const about = A ? A.about : ABOUT_EN;
  const steps = A ? A.steps : STEPS_EN;
  const whatsapp = `https://wa.me/201063618217?text=${encodeURIComponent(A ? A.whatsapp : "Hi, I'd like to book a 15-minute consultation with a PLACES advisor.")}`;
  const whatsappLabel = A ? A.ctaButton : "Talk to us on WhatsApp";
  const teamTitleOf = (m: TeamMember) => (A ? A.titles[m.title] ?? m.title : m.title);

  return (
    <div className="min-h-screen flex flex-col font-sans bg-background" lang={isAr ? "ar" : undefined}>
      <SchemaMarkup
        schema={breadcrumbSchema(
          A
            ? [
                { name: A.home, url: intl ? pathIn("/", lang) : L("/") },
                { name: A.crumb, url: selfPath },
              ]
            : [
                { name: "Home", url: "/" },
                { name: "Why PLACES", url: "/why-places" },
              ],
        )}
      />
      <SchemaMarkup
        schema={
          A
            ? {
                ...aboutPageSchema(),
                name: A.schemaName,
                url: `https://places-egy.com${selfPath}`,
                description: intl ? intl.pageMeta["/why-places"].description : AR_PAGE_META["/ar/why-places"].description,
                inLanguage: intl ? (intl.lang === "zh" ? "zh-Hans" : "tr") : "ar",
              }
            : aboutPageSchema()
        }
      />
      <Navbar />

      <main className="flex-1">
        {/* Hero (2 Jan redesign): same page heading as the service pages, then
            the team photo across the full width with the four figures below. */}
        <section className="pt-28 md:pt-36">
          <div className="container mx-auto px-6 md:px-10 max-w-6xl">
            <nav className="mb-8 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground" aria-label="Breadcrumb">
              <Link href={L("/")} className="hover:text-primary transition-colors">{A ? A.home : "Home"}</Link>
              <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden />
              <span className="font-medium text-primary" aria-current="page">{A ? A.crumb : "Why PLACES"}</span>
            </nav>
            <div className="grid gap-6 lg:grid-cols-[0.8fr_1fr] lg:gap-10">
              <div>
                <h1 className="text-4xl md:text-[3.6rem] font-serif font-bold text-primary leading-[1.04] tracking-[-0.03em] text-balance">
                  {A ? A.h1 : "Why PLACES"}
                </h1>
                <p className="mt-4 text-xl md:text-2xl font-serif font-bold leading-snug text-accent text-balance">
                  {A ? A.focusLine : "We specialize in administrative offices."}
                </p>
              </div>
              <div>
                <p className="text-lg text-muted-foreground leading-relaxed">{about[0]}</p>
                {/* data-cta-row: the phone bottom bar hides while these buttons are on screen. */}
                <div data-cta-row data-contact-from="page_top" className="mt-7 grid gap-3 sm:flex sm:flex-wrap">
                  <Button asChild size="lg" className="group w-full sm:w-auto bg-accent hover:bg-accent/90 text-white font-semibold px-7 h-13 text-base">
                    <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="h-4 w-4" aria-hidden /> {whatsappLabel}
                    </a>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="w-full sm:w-auto bg-transparent text-primary border-primary/20 hover:border-primary/50 hover:bg-surface font-semibold px-7 h-13 text-base">
                    <a href={COMPANY_PROFILE_HREF} download={COMPANY_PROFILE_DOWNLOAD_NAME}>
                      <Download className="h-4 w-4" aria-hidden /> {I ? I.downloadNote : A ? A.download : "Download company profile"}
                    </a>
                  </Button>
                </div>
              </div>
            </div>
            <div className="mt-12 md:mt-14 aspect-[3/2] md:aspect-[21/10] overflow-hidden rounded-2xl md:rounded-3xl bg-muted">
              <img
                src={TEAM_PHOTO}
                srcSet={heroSrcSet(TEAM_PHOTO)}
                sizes={WIDE_HERO_SIZES}
                alt={A ? A.teamTitle : "The PLACES team"}
                width={1200}
                height={800}
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover object-[50%_55%]"
              />
            </div>
            <dl className="mt-10 md:mt-12 grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
              {STATS.map((n, i) => (
                <div key={n} className="flex flex-col-reverse justify-end">
                  <dt className="mt-2 text-sm md:text-base text-muted-foreground">{A ? A.stats[i] : STATS_EN[i]}</dt>
                  <dd className="text-4xl md:text-6xl font-serif font-bold leading-none tracking-[-0.03em] text-primary">
                    <bdi>{n}</bdi>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* The five steps: heading and guide link stay beside the list. */}
        <Band>
          <FadeInSection className="grid items-start gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <div className="lg:sticky lg:top-28">
              <h2 className="text-3xl md:text-[2.75rem] font-serif font-bold leading-[1.1] tracking-[-0.02em] text-balance text-primary">
                {A ? A.stepsTitle : "How we work with you"}
              </h2>
              <Link href={L("/guides/how-to-choose-office-broker-egypt")} className="group mt-5 inline-flex items-center gap-2 font-semibold text-accent hover:underline">
                {(I ? I.brokerGuideLink : A ? "كيف تختار شركة بروكر عقارات للمكاتب في مصر" : "How to choose an office real estate broker in Egypt").replace(/\s*→$/, "")}
                <ArrowReveal className="h-4 w-4" />
              </Link>
            </div>
            <ol className="grid gap-3">
              {steps.map((s, i) => (
                <li key={s.label} className="reveal-item flex items-start gap-5 rounded-2xl bg-surface p-5 md:gap-7 md:p-6" style={{ "--i": i } as CSSProperties}>
                  <span className="w-8 shrink-0 text-4xl font-serif font-bold leading-none tabular-nums text-accent" aria-hidden>{i + 1}</span>
                  <div>
                    <h3 className="text-lg md:text-xl font-serif font-bold leading-snug text-primary">{s.label}</h3>
                    <p className="mt-1 text-muted-foreground leading-relaxed">{s.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </FadeInSection>
        </Band>

        {/* Mission and who we work with */}
        <Band tone="dark">
          <FadeInSection className="grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <h2 className="text-3xl md:text-[2.75rem] font-serif font-bold leading-[1.1] tracking-[-0.02em] text-balance text-white">
              {A ? A.missionTitle : "Making real estate effortless"}
            </h2>
            <div>
              <div className="space-y-5 text-lg text-white/75 leading-relaxed">
                <p>
                  {A ? (
                    <>
                      {A.missionBefore}
                      <Link href={L("/services/tenant-representation")} className="font-semibold text-accent hover:underline">{A.missionLink}</Link>
                      {A.missionAfter}
                    </>
                  ) : (
                    <>
                      To provide specialized real estate services focused entirely on administrative spaces across all
                      sectors of the market. We offer full support in securing suitable office spaces through{" "}
                      <Link href="/services/tenant-representation" className="font-semibold text-accent hover:underline">leasing, where we represent the tenant</Link>,
                      or acquisition, whether for income-generating leased assets or vacant properties with investment
                      potential. Our mission is to ensure efficient operations while maximizing long-term asset
                      performance and value.
                    </>
                  )}
                </p>
                <p>{about[1]}</p>
              </div>
              <h3 className="mt-9 text-base font-sans font-semibold text-white">{A ? A.whoLabel : "Who we work with"}</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {(A ? A.who : WHO_EN).map((w) => (
                  <li key={w} className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white">{w}</li>
                ))}
              </ul>
            </div>
          </FadeInSection>
        </Band>

        {/* What sets us apart */}
        <Band>
          <FadeInSection>
            <SectionHead title={A ? A.pillarsTitle : "Six pillars, one promise"} />
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {values.map((v, i) => (
                <li key={v.title} className="reveal-item rounded-2xl bg-surface p-6 md:p-7" style={{ "--i": i } as CSSProperties}>
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 text-accent">
                    <v.icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-lg md:text-xl font-serif font-bold leading-snug text-primary">{v.title}</h3>
                  <p className="mt-2 text-muted-foreground leading-relaxed">{v.desc}</p>
                </li>
              ))}
            </ul>
          </FadeInSection>
        </Band>

        {/* Team: the heading shares the first row with the two founders, and a
            contact card closes the last row. */}
        <section id="team" className="scroll-mt-20 pb-8">
          <div className="container mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-8 px-6 md:gap-x-5 md:gap-y-10 md:px-10 lg:grid-cols-4">
            <div className="col-span-2 self-center lg:pe-10">
              <h2 className="text-3xl md:text-[2.75rem] font-serif font-bold leading-[1.1] tracking-[-0.02em] text-balance text-primary">
                {A ? A.teamTitle : "The people behind PLACES"}
              </h2>
              <p className="mt-5 text-lg text-muted-foreground leading-relaxed">
                {A ? A.teamLead : "Advisors and brokers with end-to-end knowledge of Egypt's administrative real estate market."}
              </p>
            </div>
            {TEAM.map((m) => (
              <TeamCard key={m.name} member={m} title={teamTitleOf(m)} />
            ))}
            <a
              data-contact-from="contact_card"
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex aspect-[4/5] flex-col justify-between rounded-2xl bg-primary p-5 text-white md:p-6"
            >
              <MessageCircle className="h-7 w-7 text-accent" aria-hidden />
              <span className="text-lg md:text-2xl font-serif font-bold leading-tight text-balance">
                {whatsappLabel} <ArrowReveal className="h-5 w-5" />
              </span>
            </a>
          </div>
        </section>

        {/* Every client logo, from the dashboard */}
        <ClientsStrip />

        {/* FAQ (Chinese/Turkish pages only) */}
        {I && <SchemaMarkup schema={faqSchema(I.faqs)} />}
        {I && (
          <Band>
            <SectionHead title={I.faqTitle} />
            <FaqAccordionList faqs={I.faqs} />
          </Band>
        )}

        <CtaBand
          title={A ? A.ctaTitle : "Want our take on your specific situation?"}
          text={A ? A.ctaText : "Book a free 15-minute consultation with a PLACES advisor."}
          primary={{
            label: intl ? intl.servicesIndex.talk : isAr ? SERVICE_COMMON_AR.talk : "Talk to an advisor",
            href: L("/contact"),
            form: { intent: "other", pageName: `Why PLACES${lang === "en" ? "" : ` (${lang.toUpperCase()})`}` },
          }}
          whatsappHref={whatsapp}
        />
      </main>

      <Footer />
      {!intl && <CornerSlideMagnet />}
    </div>
  );
}
