import { Link } from "wouter";
import { ArrowRight, ChevronRight } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SchemaMarkup } from "@/components/SchemaMarkup";
import { CtaBand } from "@/components/service-page";
import { ToolPreview } from "@/components/tools/ToolPreview";
import { useDocumentMeta } from "@/lib/use-document-meta";
import { breadcrumbSchema, faqSchema } from "@/lib/schema";
import { useLang } from "@/lib/ui-text";
import { TOOLS, TOOLS_HUB, TOOL_GROUPS, toolPath } from "@/lib/tools";

const SITE = "https://places-egy.com";

/** Card colours: soft red, sand and stone, shifted by one in each section. */
const TINTS = ["bg-tint-rose", "bg-tint-sand", "bg-tint-stone"];

const T = {
  en: {
    home: "Home",
    note: "Free to use. The calculators ask for your name and phone number once, before the first result. The feddan converter never does.",
    quickTitle: "Quick answers",
    sources: "Office figures come from our 2026 guides, tax figures from current Egyptian law.",
    ctaTitle: "Rather talk it through?", ctaText: "Tell us your team size and area. An advisor will reply with offices that fit.", cta: "Send your requirements",
  },
  ar: {
    home: "الرئيسية",
    note: "الاستخدام مجاني. تطلب الحاسبات اسمك ورقم هاتفك مرة واحدة قبل أول نتيجة، أما محوّل الفدان والقيراط فلا يطلب أي بيانات.",
    quickTitle: "إجابات سريعة",
    sources: "أرقام المكاتب من أدلتنا لعام 2026، وأرقام الضرائب من القوانين المصرية السارية.",
    ctaTitle: "تفضل التحدث إلى مستشار؟", ctaText: "أخبرنا بعدد فريقك والمنطقة، وسيرد عليك أحد مستشارينا بالمكاتب المناسبة.", cta: "أرسل طلبك",
  },
};

// /tools and /ar/tools. A directory since 25 Dec, laid out like octopods.io/tools
// (user): each job's heading beside its cards, with a drawing of the answer.
export default function ToolsIndexPage() {
  const { isAr, href: L } = useLang();
  const x = isAr ? TOOLS_HUB.ar : TOOLS_HUB.en;
  const t = isAr ? T.ar : T.en;
  const path = isAr ? "/ar/tools" : "/tools";
  useDocumentMeta({ title: x.metaTitle, description: x.description, url: `${SITE}${path}` });

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans" lang={isAr ? "ar" : undefined}>
      <SchemaMarkup schema={breadcrumbSchema([{ name: t.home, url: L("/") }, { name: x.name, url: path }])} />
      <SchemaMarkup schema={faqSchema(x.faqs.map((f) => ({ question: f.question, answer: `${f.figure}. ${f.answer}` })))} />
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
        <section className="pt-28 pb-14 md:pt-32 md:pb-20">
          <div className="container mx-auto max-w-6xl px-6 md:px-10">
            <nav className="mb-8 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground" aria-label="Breadcrumb">
              <Link href={L("/")} className="transition-colors hover:text-primary">{t.home}</Link>
              <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden />
              <span className="font-medium text-primary" aria-current="page">{x.name}</span>
            </nav>
            <div className="mx-auto max-w-4xl text-center">
              <p className="mb-3 font-semibold text-accent">{x.eyebrow}</p>
              <h1 className="font-serif text-[2.6rem] font-bold leading-[1.06] tracking-[-0.03em] text-primary md:text-[4.2rem]">
                {x.h1.slice(0, -x.h1Accent.length)}<span className="block text-accent">{x.h1Accent}</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground md:text-xl">{x.intro}</p>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-pretty text-muted-foreground">{t.note}</p>
            </div>
          </div>
        </section>

        {TOOL_GROUPS.map((g, gi) => {
          const head = isAr ? g.ar : g.en;
          return (
            <section key={g.id} aria-labelledby={`tools-${g.id}`} className="pb-14 md:pb-20">
              <div className="container mx-auto grid max-w-6xl gap-6 px-6 md:px-10 lg:grid-cols-[1fr_2fr] lg:gap-12">
                <div className="self-start lg:sticky lg:top-28">
                  <h2 id={`tools-${g.id}`} className="font-serif text-3xl font-bold leading-tight tracking-[-0.02em] text-balance text-primary md:text-[2.4rem]">{head.title}</h2>
                  <p className="mt-3 max-w-xs text-muted-foreground md:text-lg">{head.text}</p>
                </div>
                <ul className="grid gap-4 md:grid-cols-2">
                  {TOOLS.filter((tool) => tool.group === g.id).map((tool, i) => {
                    const c = isAr ? tool.ar : tool.en;
                    const wide = i === 2; // the third card fills the row
                    return (
                      <li key={tool.slug} className={wide ? "md:col-span-2" : ""}>
                        <Link
                          href={L(toolPath(tool.slug))}
                          className={`group flex h-full flex-col justify-between gap-8 rounded-3xl p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 md:p-7 ${wide ? "md:flex-row md:items-end" : "md:min-h-72"} ${TINTS[(gi + i) % TINTS.length]}`}
                        >
                          <span className={wide ? "block md:max-w-sm md:self-start" : "block"}>
                            <h3 className="font-serif text-xl font-bold leading-snug text-primary md:text-2xl">
                              {c.name.slice(0, c.name.lastIndexOf(" ") + 1)}
                              <span className="whitespace-nowrap">{c.name.slice(c.name.lastIndexOf(" ") + 1)} <ArrowRight className="ms-1 inline h-5 w-5 text-accent transition-transform group-hover:translate-x-1 motion-reduce:transition-none rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden /></span>
                            </h3>
                            <span className="mt-2 block leading-relaxed text-muted-foreground">{c.card}</span>
                          </span>
                          <span className={`block w-full max-w-72 self-end ${wide ? "md:shrink-0" : ""}`}><ToolPreview slug={tool.slug} /></span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          );
        })}

        <section className="pb-16 pt-4 md:pb-24">
          <div className="container mx-auto grid max-w-6xl gap-6 px-6 md:px-10 lg:grid-cols-[1fr_2fr] lg:gap-12">
            <div className="self-start lg:sticky lg:top-28">
              <h2 className="font-serif text-3xl font-bold leading-tight tracking-[-0.02em] text-primary md:text-[2.4rem]">{t.quickTitle}</h2>
              <p className="mt-3 max-w-xs text-muted-foreground">{t.sources}</p>
            </div>
            <ul className="space-y-3">
              {x.faqs.map((f) => (
                <li key={f.question}>
                  <Link href={L(toolPath(f.tool))} className="group grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-3 rounded-2xl bg-surface p-5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:grid-cols-[13rem_1fr_auto] md:px-7">
                    <span className="order-2 col-span-2 font-serif text-3xl font-bold leading-tight tracking-[-0.02em] tabular-nums text-accent md:order-none md:col-span-1"><bdi>{f.figure}</bdi></span>
                    <span className="contents md:block">
                      <h3 className="font-serif text-lg font-bold leading-snug text-primary">{f.question}</h3>
                      <span className="order-3 col-span-2 -mt-2 block text-muted-foreground md:mt-1">{f.answer}</span>
                    </span>
                    <ArrowRight className="h-5 w-5 text-accent rtl:rotate-180" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <CtaBand title={t.ctaTitle} text={t.ctaText} primary={{ label: t.cta, href: L("/contact"), form: { intent: "rent", pageName: `Tools hub${isAr ? " (AR)" : ""}` } }} />
      </main>
      <Footer />
    </div>
  );
}
