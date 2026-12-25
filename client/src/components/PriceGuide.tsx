import { tint } from "@/lib/tints";
import { Banknote } from "lucide-react";
import { fmtMoney, perSqmCell, priceGuideCopy, type DealSlug, type PriceGuide as Guide, type PriceGuideRow } from "@/lib/landing-pages";
import { guideLabelAr, perSqmCellAr, priceGuideCopyAr, totalCellAr } from "@/lib/landing-pages-ar";
import { guideLabelIntl, perSqmCellIntl, priceGuideCopyIntl, totalCellIntl, type IntlLang } from "@/lib/intl";

/**
 * "Office rent prices in New Cairo": live price per m² by finishing and by size
 * (5 Dec). Same content as priceGuideHtml() in the server render. Soft panels,
 * no white boxes; the range sits under each figure so it fits a phone.
 */
export function PriceGuideSection({
  deal,
  guide,
  place,
  at,
  isAr,
  intl,
}: {
  deal: DealSlug;
  guide: Guide | null;
  place: string;
  at?: string;
  isAr: boolean;
  /** Chinese or Turkish page (14 Dec): that language's labels and number format. */
  intl?: IntlLang | null;
}) {
  if (!guide) return null;
  // `at`: "on 90th Street" for street pages (English); defaults to "in {place}".
  const c = intl ? priceGuideCopyIntl(intl, deal, place) : isAr ? priceGuideCopyAr(deal, place) : priceGuideCopy(deal, place, at);
  const label = (r: PriceGuideRow) => (intl ? guideLabelIntl(intl, r) : isAr ? guideLabelAr(r) : r.label);
  const cell = (n: number) => (intl ? perSqmCellIntl(intl, deal, n) : isAr ? perSqmCellAr(deal, n) : perSqmCell(deal, n));
  const total = (n: number) => (intl ? totalCellIntl(intl, n) : isAr ? totalCellAr(n) : `EGP ${fmtMoney(n)}`);

  // The total column only on the size table: by finishing it would mix small
  // and large units. The middle-half range sits under the typical figure, so
  // the table fits a phone without scrolling sideways.
  const table = (title: string, col: string, rows: PriceGuideRow[], withTotal: boolean, i: number) =>
    rows.length ? (
      <div className={`rounded-2xl ${tint(i)} p-5 md:p-7`}>
        <h3 className="text-lg md:text-xl font-serif font-bold text-primary">{title}</h3>
        <table className="mt-4 w-full text-start text-sm md:text-base">
          <thead>
            <tr className="text-muted-foreground align-bottom">
              <th scope="col" className="pe-3 pb-3 text-start font-medium">{col}</th>
              <th scope="col" className="pe-3 pb-3 text-start font-medium">{c.colPerSqm}</th>
              {withTotal && <th scope="col" className="pb-3 text-start font-medium">{c.colTotal}</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-primary/10">
            {rows.map((r) => (
              <tr key={r.key} className="align-top">
                <th scope="row" className="pe-3 py-3 text-start font-semibold text-primary">{label(r)}</th>
                <td className="pe-3 py-3">
                  <span className="block font-serif text-lg md:text-xl font-bold text-primary whitespace-nowrap"><bdi>{cell(r.perSqm[1])}</bdi></span>
                  <span className="mt-0.5 block text-xs md:text-sm text-primary/70">
                    <span className="sr-only">{c.colRange}: </span>
                    <bdi>{cell(r.perSqm[0])}</bdi> – <bdi>{cell(r.perSqm[2])}</bdi>
                  </span>
                </td>
                {withTotal && <td className="py-3 text-primary/75 whitespace-nowrap"><bdi>{total(r.total)}</bdi></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : null;

  return (
    <section className="py-10 md:py-12">
      <div className="container mx-auto px-6 md:px-10 max-w-6xl">
        <h2 className="text-2xl md:text-3xl font-serif font-bold text-primary flex items-center gap-3">
          <Banknote className="w-6 h-6 md:w-7 md:h-7 text-accent shrink-0" />
          <span>{c.heading}</span>
        </h2>
        <p className="mt-3 max-w-3xl text-base md:text-lg text-muted-foreground leading-relaxed">{c.lead}</p>
        <div className={`mt-7 grid gap-5 ${guide.byFinish.length && guide.bySize.length ? "lg:grid-cols-2" : ""}`}>
          {table(c.finishHeading, c.colFinish, guide.byFinish, false, 1)}
          {table(c.sizeHeading, c.colSize, guide.bySize, true, 2)}
        </div>
        <p className="mt-4 text-sm text-muted-foreground">{c.rangeNote} {c.source}</p>
      </div>
    </section>
  );
}
