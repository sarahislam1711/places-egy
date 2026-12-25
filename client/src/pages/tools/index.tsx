import { Link } from "wouter";
import { ArrowRight, Calculator, ChevronRight, Landmark, Ruler, type LucideIcon } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SchemaMarkup } from "@/components/SchemaMarkup";
import { CtaBand } from "@/components/service-page";
import { useDocumentMeta } from "@/lib/use-document-meta";
import { breadcrumbSchema } from "@/lib/schema";
import { useLang } from "@/lib/ui-text";
import { TOOLS, TOOLS_HUB, toolPath, type ToolSlug } from "@/lib/tools";

const SITE = "https://places-egy.com";
const ICON: Record<ToolSlug, LucideIcon> = {
  "office-space-calculator": Ruler,
  "salary-calculator": Calculator,
  "property-sale-tax-calculator": Landmark,
};

const T = {
  en: {
    home: "Home", open: "Open the calculator",
    howTitle: "Where the numbers come from",
    how: [
      { title: "Office sizes and rents", text: "The same figures as our size and rental price guides, based on 2026 asking rents in six Cairo areas." },
      { title: "Tax and insurance", text: "Current Egyptian law, including the insurance limits that apply from January 2027. Each page shows the rates it uses." },
      { title: "Your answers", text: "Salaries are worked out in your browser and never sent to us. You always see the full result first, with no sign-up." },
    ],
    ctaTitle: "Rather talk it through?", ctaText: "Tell us your team size and area. An advisor will reply with offices that fit.", cta: "Send your requirements",
  },
  ar: {
    home: "الرئيسية", open: "افتح الحاسبة",
    howTitle: "من أين تأتي الأرقام",
    how: [
      { title: "مساحات المكاتب والإيجارات", text: "الأرقام نفسها الواردة في دليلي المساحات وأسعار الإيجار، بناءً على الإيجارات المطلوبة في 2026 في ست مناطق بالقاهرة." },
      { title: "الضرائب والتأمينات", text: "وفق القوانين المصرية السارية، بما فيها حدود التأمينات المطبقة من يناير 2027. وتعرض كل صفحة النسب المستخدمة فيها." },
      { title: "إجاباتك", text: "تُحسب الرواتب داخل متصفحك ولا تُرسل إلينا. وترى النتيجة كاملة أولًا ودون تسجيل." },
    ],
    ctaTitle: "تفضل التحدث إلى مستشار؟", ctaText: "أخبرنا بعدد فريقك والمنطقة، وسيرد عليك أحد مستشارينا بالمكاتب المناسبة.", cta: "أرسل طلبك",
  },
};

// /tools and /ar/tools (24 Dec). The first tool is the wide dark card: it is
// the one closest to renting an office.
export default function ToolsIndexPage() {
  const { isAr, href: L } = useLang();
  const x = isAr ? TOOLS_HUB.ar : TOOLS_HUB.en;
  const t = isAr ? T.ar : T.en;
  const path = isAr ? "/ar/tools" : "/tools";
  useDocumentMeta({ title: x.metaTitle, description: x.description, url: `${SITE}${path}` });

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans" lang={isAr ? "ar" : undefined}>
      <SchemaMarkup schema={breadcrumbSchema([{ name: t.home, url: L("/") }, { name: x.name, url: path }])} />
      <SchemaMarkup
        schema={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          "@id": `${SITE}${path}#collection`,
          name: x.h1,
          description: x.description,
          url: `${SITE}${path}`,
          inLanguage: isAr ? "ar" : "en",
          isPartOf: { "@id": `${SITE}/#website` },
          mainEntity: {
            "@type": "ItemList",
            itemListElement: TOOLS.map((tool, i) => ({ "@type": "ListItem", position: i + 1, name: (isAr ? tool.ar : tool.en).name, url: `${SITE}${L(toolPath(tool.slug))}` })),
          },
        }}
      />
      <Navbar />
      <main className="flex-1">
        <section className="pt-28 pb-12 md:pt-36 md:pb-16">
          <div className="container mx-auto max-w-6xl px-6 md:px-10">
            <nav className="mb-8 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground" aria-label="Breadcrumb">
              <Link href={L("/")} className="transition-colors hover:text-primary">{t.home}</Link>
              <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden />
              <span className="font-medium text-primary" aria-current="page">{x.name}</span>
            </nav>
            <h1 className="max-w-4xl font-serif text-4xl font-bold leading-[1.04] tracking-[-0.03em] text-balance text-primary md:text-[3.6rem]">{x.h1}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">{x.intro}</p>

            <ul className="mt-10 grid gap-5 md:mt-12 md:grid-cols-2">
              {TOOLS.map((tool, i) => {
                const c = isAr ? tool.ar : tool.en;
                const Icon = ICON[tool.slug];
                const lead = i === 0;
                return (
                  <li key={tool.slug} className={lead ? "md:col-span-2" : ""}>
                    <Link
                      href={L(toolPath(tool.slug))}
                      className={`group flex h-full flex-col justify-between gap-10 rounded-3xl p-7 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 md:p-10 ${lead ? "bg-primary text-white md:flex-row md:items-end" : "bg-surface"}`}
                    >
                      <div className="max-w-lg">
                        <Icon className={`h-7 w-7 ${lead ? "text-accent-bright" : "text-accent"}`} aria-hidden />
                        <h2 className={`mt-5 font-serif text-2xl font-bold md:text-3xl ${lead ? "text-white" : "text-primary"}`}>{c.name}</h2>
                        <span className={`mt-3 block text-base leading-relaxed md:text-lg ${lead ? "text-white/75" : "text-muted-foreground"}`}>{c.card}</span>
                        <span className={`mt-6 inline-flex items-center gap-2 font-semibold ${lead ? "text-white" : "text-accent"}`}>
                          {t.open} <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
                        </span>
                      </div>
                      <div className="md:max-w-xs">
                        <span className={`block font-serif font-bold leading-none tracking-[-0.03em] ${lead ? "text-5xl text-white md:text-7xl" : "text-4xl text-primary md:text-5xl"}`}><bdi>{c.example.value}</bdi></span>
                        <span className={`mt-3 block ${lead ? "text-white/75" : "text-muted-foreground"}`}>{c.example.label}</span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className="pb-16 md:pb-24">
          <div className="container mx-auto max-w-6xl px-6 md:px-10">
            <h2 className="font-serif text-2xl font-bold text-primary md:text-3xl">{t.howTitle}</h2>
            <div className="mt-7 grid gap-8 md:grid-cols-3">
              {t.how.map((h) => (
                <div key={h.title}>
                  <h3 className="font-serif text-lg font-bold text-primary md:text-xl">{h.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{h.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <CtaBand title={t.ctaTitle} text={t.ctaText} primary={{ label: t.cta, href: L("/contact"), form: { intent: "rent", pageName: `Tools hub${isAr ? " (AR)" : ""}` } }} />
      </main>
      <Footer />
    </div>
  );
}
