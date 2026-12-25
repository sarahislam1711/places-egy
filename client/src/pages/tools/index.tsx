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
import { TOOLS, TOOLS_HUB, TOOL_GROUPS, findTool, toolPath } from "@/lib/tools";

const SITE = "https://places-egy.com";

const T = {
  en: {
    home: "Home",
    note: "Free to use. The calculators ask for your name and phone number once, before the first result. The feddan converter never does.",
    quickTitle: "Quick answers",
    sources: "Office figures match our 2026 guides. Tax and insurance follow current Egyptian law, and each page lists the rates it uses. Salaries you type are never sent to us.",
    ctaTitle: "Rather talk it through?", ctaText: "Tell us your team size and area. An advisor will reply with offices that fit.", cta: "Send your requirements",
  },
  ar: {
    home: "الرئيسية",
    note: "الاستخدام مجاني. تطلب الحاسبات اسمك ورقم هاتفك مرة واحدة قبل أول نتيجة، أما محوّل الفدان والقيراط فلا يطلب أي بيانات.",
    quickTitle: "إجابات سريعة",
    sources: "أرقام المكاتب هي نفسها في أدلتنا لعام 2026. وتتبع الضرائب والتأمينات القوانين المصرية السارية، وتعرض كل صفحة النسب المستخدمة فيها. ولا تُرسل إلينا الرواتب التي تكتبها.",
    ctaTitle: "تفضل التحدث إلى مستشار؟", ctaText: "أخبرنا بعدد فريقك والمنطقة، وسيرد عليك أحد مستشارينا بالمكاتب المناسبة.", cta: "أرسل طلبك",
  },
};

// /tools and /ar/tools. A directory since 25 Dec: every tool as an equal card
// under the job it belongs to, each with a small drawing of its answer.
export default function ToolsIndexPage() {
  const { isAr, href: L } = useLang();
  const x = isAr ? TOOLS_HUB.ar : TOOLS_HUB.en;
  const t = isAr ? T.ar : T.en;
  const path = isAr ? "/ar/tools" : "/tools";
  useDocumentMeta({ title: x.metaTitle, description: x.description, url: `${SITE}${path}` });

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans" lang={isAr ? "ar" : undefined}>
      <SchemaMarkup schema={breadcrumbSchema([{ name: t.home, url: L("/") }, { name: x.name, url: path }])} />
      <SchemaMarkup schema={faqSchema(x.faqs.map(({ question, answer }) => ({ question, answer })))} />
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
        <section className="pt-28 pb-10 md:pt-36 md:pb-14">
          <div className="container mx-auto max-w-6xl px-6 md:px-10">
            <nav className="mb-8 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground" aria-label="Breadcrumb">
              <Link href={L("/")} className="transition-colors hover:text-primary">{t.home}</Link>
              <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden />
              <span className="font-medium text-primary" aria-current="page">{x.name}</span>
            </nav>
            <p className="mb-3 font-semibold text-accent">{x.eyebrow}</p>
            <h1 className="max-w-4xl font-serif text-4xl font-bold leading-[1.04] tracking-[-0.03em] text-balance text-primary md:text-[3.6rem]">{x.h1}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">{x.intro}</p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">{t.note}</p>
          </div>
        </section>

        {TOOL_GROUPS.map((g) => {
          const head = isAr ? g.ar : g.en;
          return (
            <section key={g.id} aria-labelledby={`tools-${g.id}`} className="pb-12 md:pb-16">
              <div className="container mx-auto max-w-6xl px-6 md:px-10">
                <h2 id={`tools-${g.id}`} className="font-serif text-2xl font-bold text-primary md:text-3xl">{head.title}</h2>
                <p className="mt-2 text-muted-foreground md:text-lg">{head.text}</p>
                <ul className="mt-6 grid gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3">
                  {TOOLS.filter((tool) => tool.group === g.id).map((tool) => {
                    const c = isAr ? tool.ar : tool.en;
                    return (
                      <li key={tool.slug}>
                        <Link href={L(toolPath(tool.slug))} className="group flex h-full flex-col rounded-3xl bg-surface p-6 transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 md:p-7">
                          <h3 className="flex items-start justify-between gap-4 font-serif text-xl font-bold leading-snug text-primary">
                            {c.name}
                            <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-accent rtl:rotate-180" aria-hidden />
                          </h3>
                          <span className="mb-6 mt-2 block leading-relaxed text-muted-foreground">{c.card}</span>
                          <span className="mt-auto block"><ToolPreview slug={tool.slug} /></span>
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
          <div className="container mx-auto max-w-6xl px-6 md:px-10">
            <h2 className="font-serif text-2xl font-bold text-primary md:text-3xl">{t.quickTitle}</h2>
            <div className="mt-7 grid gap-x-10 gap-y-8 md:grid-cols-2">
              {x.faqs.map((f) => (
                <div key={f.question}>
                  <h3 className="font-serif text-lg font-bold text-balance text-primary md:text-xl">{f.question}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{f.answer}</p>
                  <Link href={L(toolPath(f.tool))} className="mt-1 inline-flex min-h-11 items-center gap-2 font-semibold text-accent underline-offset-4 hover:underline">
                    {(isAr ? findTool(f.tool).ar : findTool(f.tool).en).name} <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
                  </Link>
                </div>
              ))}
              <p className="self-start leading-relaxed text-muted-foreground">{t.sources}</p>
            </div>
          </div>
        </section>
        <CtaBand title={t.ctaTitle} text={t.ctaText} primary={{ label: t.cta, href: L("/contact"), form: { intent: "rent", pageName: `Tools hub${isAr ? " (AR)" : ""}` } }} />
      </main>
      <Footer />
    </div>
  );
}
