import { Link } from "wouter";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RequirementsTrigger } from "@/components/RequirementsForm";
import { TENANT_REP_PATH, tenantRepCopy, type TenantRepVariant } from "@/lib/tenant-rep-cta";
import { localHref, type Lang } from "@/lib/i18n";
import { intlText } from "@/lib/intl";

// "Use a tenant rep" call-out for rent pages, listings, guides and FAQs.
// Left: headline, one line, three quick points. Right: the "EGP 0" promise and
// the actions (the requirements form opens in place; the text link explains
// the service). Two columns only on wide screens (lg); below that the promise
// becomes a band under the points, so nothing is squeezed or left empty.
// Crawlers get the same message from tenantRepHtml() in the server render.
export function TenantRepCallout({ variant = "rent", className = "", lang = "en" }: { variant?: TenantRepVariant; className?: string; lang?: Lang }) {
  const intl = intlText(lang);
  const ar = lang === "ar";
  // Chinese and Turkish (14 Dec): their own wording; the team's form label stays English.
  const c = intl
    ? { ...intl.tenantRepCallout[variant], formPage: `${tenantRepCopy(variant, "en").formPage} (${lang.toUpperCase()})` }
    : tenantRepCopy(variant, ar ? "ar" : "en");
  return (
    <aside className={`overflow-hidden rounded-3xl bg-surface text-primary ${className}`}>
      {/* grid-cols-1 = minmax(0,1fr): a wide button can no longer stretch the column past the card on phones (4 Dec). */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr]">
        <div className="p-6 md:p-10">
          <h2 className="text-2xl md:text-3xl font-serif font-bold leading-tight tracking-[-0.02em] text-primary">{c.title}</h2>
          {/* Phones: title + three points say it; the lead line shows from md up. */}
          <p className="hidden md:block mt-2 text-lg text-muted-foreground">{c.lead}</p>
          <ul className="mt-5 md:mt-6 space-y-3">
            {c.points.map((p) => (
              <li key={p} className="flex items-start gap-3 text-primary">
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden />
                </span>
                <span className="leading-relaxed">{p}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col justify-center p-6 pt-0 lg:pt-10 md:px-10 md:py-8 lg:p-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between lg:flex-col lg:items-start lg:justify-center">
            <div>
              <p className="font-serif text-4xl md:text-6xl font-bold leading-none tracking-[-0.03em] text-primary">{intl ? intl.tenantRepCallout[variant].zero : ar ? "0 ج.م" : "EGP 0"}</p>
              <p className="mt-2 md:mt-3 text-sm md:text-base text-muted-foreground">{intl ? intl.tenantRepCallout[variant].zeroLine : ar ? "للمستأجر. المالك هو من يدفع أتعابنا." : "for tenants. The landlord pays our fee."}</p>
            </div>
            <div className="flex w-full md:w-auto flex-col items-start gap-4">
              <RequirementsTrigger button="tenant_rep_panel" config={{ intent: "rent", pageName: c.formPage }} fallbackHref="/contact">
                <Button size="lg" className="w-full md:w-auto justify-center bg-accent hover:bg-accent/90 text-white font-semibold px-6 h-12 text-base">
                  {intl ? intl.tenantRepCallout[variant].send : ar ? "أرسل طلبك" : <><span className="md:hidden">Send your requirements</span><span className="hidden md:inline">Send us your requirements</span></>} <ArrowRight className="ms-2 w-4 h-4 rtl:rotate-180" />
                </Button>
              </RequirementsTrigger>
              <Link
                href={localHref(TENANT_REP_PATH, lang)}
                className="group inline-flex items-center gap-1.5 text-sm font-medium text-primary/70 hover:text-accent transition-colors"
              >
                {c.link}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
