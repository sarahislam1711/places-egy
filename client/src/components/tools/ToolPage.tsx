import { toolTint } from "@/lib/tints";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight, ChevronRight, LayoutGrid } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SchemaMarkup } from "@/components/SchemaMarkup";
import { FaqAccordionList } from "@/components/FaqAccordionList";
import { useDocumentMeta } from "@/lib/use-document-meta";
import { breadcrumbSchema, faqSchema } from "@/lib/schema";
import { trackEvent } from "@/lib/analytics";
import { useLang } from "@/lib/ui-text";
import { TOOLS, TOOLS_HUB, findTool, toolPath, type ToolSlug } from "@/lib/tools";
import { parseAmount } from "@/lib/tool-calc";
import { ToolGate } from "./ToolGate";

const SITE = "https://places-egy.com";

/**
 * GA4 events for a tool: tool_start on the first change, tool_result once the
 * answers settle. Pass bands and choices only, never salaries or prices.
 */
export function useToolTracking(toolId: string, params: Record<string, string | number>) {
  const [touched, setTouched] = useState(false);
  const key = JSON.stringify(params);
  const lastSent = useRef("");
  const touch = useCallback(() => setTouched(true), []);
  useEffect(() => {
    if (touched) trackEvent("tool_start", { tool: toolId });
  }, [touched, toolId]);
  useEffect(() => {
    if (!touched || lastSent.current === key) return;
    const timer = setTimeout(() => {
      lastSent.current = key;
      trackEvent("tool_result", { tool: toolId, ...JSON.parse(key) });
    }, 2500);
    return () => clearTimeout(timer);
  }, [touched, key, toolId]);
  return { touched, touch };
}

export const teamBand = (n: number) => (n <= 0 ? "none" : n <= 10 ? "1-10" : n <= 25 ? "11-25" : n <= 50 ? "26-50" : n <= 100 ? "51-100" : "100+");

/** Fills a field from the address, e.g. "?team=20" or "?sqm=180" from another tool's link. */
export function useFromLink(name: "team" | "sqm", set: (n: number) => void) {
  const apply = useRef(set);
  useEffect(() => {
    const from = parseAmount(new URLSearchParams(window.location.search).get(name) ?? "");
    if (from > 0 && from <= (name === "team" ? 5_000 : 100_000)) apply.current(from);
  }, [name]);
}

/** Every tool in one row, the current one marked. Scrolls sideways on phones. */
function ToolSwitcher({ slug }: { slug: ToolSlug }) {
  const { isAr, href: L } = useLang();
  const current = useRef<HTMLLIElement>(null);
  const row = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const li = current.current;
    const ul = row.current;
    if (!li || !ul) return;
    const a = li.getBoundingClientRect();
    const b = ul.getBoundingClientRect();
    ul.scrollLeft += a.left + a.width / 2 - (b.left + b.width / 2);
  }, [slug]);
  const pill = "inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-medium lg:px-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent";
  return (
    <nav aria-label={isAr ? "كل الأدوات" : "All tools"} className="mb-10">
      <ul ref={row} className="-mx-6 flex gap-2 overflow-x-auto px-6 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden">
        <li>
          <Link href={L("/tools")} className={`${pill} bg-surface text-primary transition-colors hover:bg-muted`}>
            <LayoutGrid className="h-4 w-4 text-accent" aria-hidden /> {isAr ? "كل الأدوات" : "All tools"}
          </Link>
        </li>
        {TOOLS.map((t) => {
          const here = t.slug === slug;
          return (
            <li key={t.slug} ref={here ? current : undefined}>
              <Link href={L(toolPath(t.slug))} aria-current={here ? "page" : undefined} className={`${pill} ${here ? "bg-primary text-white" : "bg-surface text-primary transition-colors hover:bg-muted"}`}>
                {(isAr ? t.ar : t.en).short}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Body copy under the calculator: headings, paragraphs, tables in the site's text style. */
export function ToolSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="py-8 md:py-10">
      <div className="container mx-auto max-w-6xl px-6 md:px-10">
        <h2 className="font-serif text-2xl font-bold text-balance text-primary md:text-3xl">{title}</h2>
        <div className="mt-5 max-w-3xl space-y-4 text-base leading-relaxed text-muted-foreground md:text-lg [&_a]:font-semibold [&_a]:text-accent [&_a]:underline-offset-4 hover:[&_a]:underline [&_strong]:text-primary">{children}</div>
      </div>
    </section>
  );
}

export function ToolTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded-2xl bg-surface p-4 md:p-6">
      <table className="w-full text-start text-sm md:text-base">
        <thead>
          <tr>{head.map((h) => <th key={h} scope="col" className="pe-3 pb-3 text-start font-medium text-muted-foreground last:pe-0">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]}>
              {r.map((c, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="py-2.5 pe-3 text-start font-semibold text-primary"><bdi>{c}</bdi></th>
                ) : (
                  <td key={i} className="py-2.5 pe-3 tabular-nums text-primary last:pe-0"><bdi>{c}</bdi></td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Every /tools/{slug} page: the row of tools, header, calculator, extras, FAQs,
 * next steps. `carry` (size or team, never prices or salaries) goes along in
 * the links to the other tools. `gated={false}` shows the result to everyone.
 */
export function ToolPage({ slug, inputs, result, carry, gated = true, children }: { slug: ToolSlug; inputs: ReactNode; result: ReactNode; carry?: { team?: number; sqm?: number }; gated?: boolean; children?: ReactNode }) {
  const { isAr, href: L } = useLang();
  const tool = findTool(slug);
  const x = isAr ? tool.ar : tool.en;
  const hub = isAr ? TOOLS_HUB.ar : TOOLS_HUB.en;
  const path = `${isAr ? "/ar" : ""}${toolPath(slug)}`;
  useDocumentMeta({ title: x.metaTitle, description: x.description, url: `${SITE}${path}` });
  const crumbs = [
    { name: isAr ? "الرئيسية" : "Home", url: L("/") },
    { name: hub.name, url: L("/tools") },
    { name: x.name, url: path },
  ];
  // The visitor's first touch on the calculator opens the name + phone pop-up.
  const [armed, setArmed] = useState(false);
  const arm = useCallback(() => setArmed(true), []);
  // Plain addresses until the visitor changes something, so crawlers see one URL per tool.
  const query = armed && carry ? new URLSearchParams(Object.entries(carry).filter(([, v]) => v > 0).map(([k, v]) => [k, String(v)])).toString() : "";
  const toolHref = (s: ToolSlug) => `${L(toolPath(s))}${query ? `?${query}` : ""}`;
  const rest = TOOLS.filter((o) => o.slug !== slug && !tool.next.includes(o.slug));
  const updated = new Date(`${tool.updatedAt}T12:00:00Z`).toLocaleDateString(isAr ? "ar-EG-u-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans" lang={isAr ? "ar" : undefined}>
      <SchemaMarkup schema={breadcrumbSchema(crumbs)} />
      <SchemaMarkup schema={faqSchema(x.faqs)} />
      <SchemaMarkup
        schema={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          "@id": `${SITE}${path}#app`,
          name: x.h1,
          description: x.description,
          url: `${SITE}${path}`,
          applicationCategory: "BusinessApplication",
          operatingSystem: "Any",
          inLanguage: isAr ? "ar" : "en",
          dateModified: tool.updatedAt,
          offers: { "@type": "Offer", price: "0", priceCurrency: "EGP" },
          publisher: { "@id": `${SITE}/#organization` },
        }}
      />
      <Navbar />
      <main className="flex-1">
        <section className="pt-28 pb-10 md:pt-36 md:pb-12">
          <div className="container mx-auto max-w-6xl px-6 md:px-10">
            <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground" aria-label="Breadcrumb">
              {crumbs.map((c, i) => (
                <span key={c.url} className="inline-flex items-center gap-1.5">
                  {i > 0 && <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden />}
                  {i < crumbs.length - 1 ? (
                    <Link href={c.url} className="transition-colors hover:text-primary">{c.name}</Link>
                  ) : (
                    <span className="font-medium text-primary" aria-current="page">{c.name}</span>
                  )}
                </span>
              ))}
            </nav>
            <ToolSwitcher slug={slug} />
            <h1 className="max-w-4xl font-serif text-4xl font-bold leading-[1.04] tracking-[-0.03em] text-balance text-primary md:text-[3.6rem]">{x.h1}</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl">{x.intro}</p>
            {/* Masked in Clarity recordings: people type salaries and prices here. */}
            <div data-clarity-mask="true" className="mt-10 grid gap-5 lg:grid-cols-2 lg:gap-6">
              <div className="space-y-7 rounded-3xl bg-surface p-6 md:p-10" onInputCapture={arm} onClickCapture={arm}>{inputs}</div>
              {gated ? <ToolGate toolId={tool.id} toolName={tool.en.name} armed={armed}>{result}</ToolGate> : result}
            </div>
          </div>
        </section>

        {children}

        <section className="py-10 md:py-12">
          <div className="container mx-auto max-w-6xl px-6 md:px-10">
            <h2 className="mb-6 font-serif text-2xl font-bold text-primary md:text-3xl">{isAr ? "أسئلة شائعة" : "Common questions"}</h2>
            <FaqAccordionList faqs={x.faqs} />
            <p className="mt-6 text-sm text-muted-foreground">
              {isAr ? `آخر مراجعة للأرقام في ${updated}. هذه تقديرات للاسترشاد وليست استشارة ضريبية أو قانونية.` : `Figures last checked on ${updated}. These are estimates for guidance, not tax or legal advice.`}
            </p>
          </div>
        </section>

        <section className="pt-4 pb-16 md:pb-24">
          <div className="container mx-auto max-w-6xl px-6 md:px-10">
            <h2 className="mb-6 font-serif text-2xl font-bold text-primary md:text-3xl">{isAr ? "الخطوة التالية" : "What to work out next"}</h2>
            <ul className="grid gap-5 md:grid-cols-2">
              {tool.next.map((s, i) => {
                const ot = isAr ? findTool(s).ar : findTool(s).en;
                return (
                  <li key={s}>
                    <Link href={toolHref(s)} className={`group flex h-full items-start justify-between gap-6 rounded-2xl ${toolTint(i)} p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent`}>
                      <span>
                        <span className="block font-serif text-lg font-bold text-primary transition-colors group-hover:text-accent md:text-xl">{ot.name}</span>
                        <span className="mt-2 block leading-relaxed text-muted-foreground">{ot.card}</span>
                      </span>
                      <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-accent rtl:rotate-180" aria-hidden />
                    </Link>
                  </li>
                );
              })}
            </ul>
            <h3 className="mb-3 mt-10 font-serif text-lg font-bold text-primary md:text-xl">{isAr ? "باقي الأدوات" : "The other tools"}</h3>
            <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((o) => (
                <li key={o.slug}>
                  <Link href={toolHref(o.slug)} className="flex min-h-11 items-center gap-2 py-2 font-medium text-primary transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                    <ArrowRight className="h-4 w-4 shrink-0 text-accent rtl:rotate-180" aria-hidden /> {(isAr ? o.ar : o.en).name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
