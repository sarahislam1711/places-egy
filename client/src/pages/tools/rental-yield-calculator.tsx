import { useState } from "react";
import { Link } from "wouter";
import { ChoiceField, NumberField, ResultPanel, ResultRow } from "@/components/tools/ToolFields";
import { ToolLead } from "@/components/tools/ToolLead";
import { ToolPage, ToolSection, ToolTable, useToolTracking } from "@/components/tools/ToolPage";
import { useLang } from "@/lib/ui-text";
import { rentalYield } from "@/lib/tool-calc";

const n = (x: number) => Math.round(x).toLocaleString("en-US");
const pct = (x: number) => `${x.toFixed(1)}%`;
const priceBand = (p: number) => (p <= 0 ? "none" : p < 5e6 ? "under-5m" : p < 15e6 ? "5m-15m" : p < 50e6 ? "15m-50m" : "50m-plus");
const yieldBand = (y: number) => (y <= 0 ? "none" : y < 4 ? "under-4" : y < 7 ? "4-7" : y < 10 ? "7-10" : "10-plus");

export default function RentalYieldCalculatorPage() {
  const { isAr, href: L } = useLang();
  const [price, setPrice] = useState(10_000_000);
  const [rent, setRent] = useState(75_000);
  const [empty, setEmpty] = useState(1);
  const [costs, setCosts] = useState(65_000);

  const y = rentalYield(price, rent, empty, costs);
  const ready = price > 0 && rent > 0;
  const { touch } = useToolTracking("tool_yield", { price_band: priceBand(price), yield_band: yieldBand(ready ? y.net : 0), empty_months: empty });
  const on = <T,>(set: (v: T) => void) => (v: T) => { touch(); set(v); };
  const money = (x: number) => (isAr ? `${n(x)} ج.م` : `EGP ${n(x)}`);

  return (
    <ToolPage
      slug="rental-yield-calculator"
      inputs={
        <>
          <NumberField label={isAr ? "سعر العقار" : "Property price"} hint={isAr ? "أضف تكلفة التشطيب إذا دفعتها" : "Add the fit-out if you paid for it"} unit={isAr ? "ج.م" : "EGP"} value={price} onChange={on(setPrice)} />
          <NumberField label={isAr ? "الإيجار الشهري" : "Rent a month"} unit={isAr ? "ج.م" : "EGP"} value={rent} onChange={on(setRent)} />
          <ChoiceField label={isAr ? "أشهر الشغور في السنة" : "Empty months a year"} value={empty} onChange={on(setEmpty)} options={[0, 1, 2, 3].map((v) => ({ value: v, label: v === 0 ? (isAr ? "لا يوجد" : "None") : String(v) }))} />
          <NumberField label={isAr ? "مصروفات المالك في السنة" : "Owner's costs a year"} hint={isAr ? "الصيانة والتأمين والضريبة العقارية وما لا يدفعه المستأجر" : "Repairs, insurance, property tax and anything the tenant does not pay"} unit={isAr ? "ج.م" : "EGP"} value={costs} onChange={on(setCosts)} />
        </>
      }
      result={
        <ResultPanel
          label={isAr ? "العائد الصافي في السنة" : "Net yield a year"}
          value={ready ? pct(y.net) : "—"}
          note={ready ? undefined : isAr ? "أدخل السعر والإيجار لترى العائد." : "Enter the price and the rent to see the yield."}
        >
          {ready && (
            <>
              <ResultRow label={isAr ? "العائد الإجمالي" : "Gross yield"} value={pct(y.gross)} />
              <ResultRow strong label={isAr ? "ما يتبقى لك في السنة" : "Left for you each year"} value={money(y.income)} />
              <ResultRow label={isAr ? "الإيجار يغطي السعر بعد" : "Rent pays back the price in"} value={y.payback ? (isAr ? `${y.payback.toFixed(1)} سنة` : `${y.payback.toFixed(1)} years`) : "—"} />
            </>
          )}
        </ResultPanel>
      }
    >
      <ToolSection title={isAr ? "العائد المعتاد في مصر" : "Usual yields in Egypt"}>
        <ToolTable
          head={isAr ? ["نوع العقار", "العائد السنوي"] : ["Property", "Yield a year"]}
          rows={
            isAr
              ? [["مكاتب إدارية من الفئة A", "7% – 10%"], ["محلات المولات الرئيسية", "8% – 12%"], ["وحدات طبية مميزة ودرايف ثرو", "10% – 14%"], ["وحدات سكنية", "4% – 6%"]]
              : [["Grade A offices", "7% – 10%"], ["Shops in prime malls", "8% – 12%"], ["Prime medical units and drive-thrus", "10% – 14%"], ["Homes", "4% – 6%"]]
          }
        />
        {isAr ? (
          <p>هذه نطاقات سوقية للاسترشاد. ويختلف العائد حسب المبنى والمستأجر وشروط العقد. تعرّف على <Link href={L("/services/income-generating-property")}>خدمة العقارات المدرة للدخل</Link>.</p>
        ) : (
          <p>These are market ranges for guidance. The building, the tenant and the lease all move the figure. See how we find <Link href={L("/services/income-generating-property")}>income-generating property</Link>.</p>
        )}
      </ToolSection>
      <ToolSection title={isAr ? "كيف يُحسب العائد" : "How the yield is worked out"}>
        <p>{isAr ? "العائد الإجمالي هو إيجار 12 شهرًا مقسومًا على السعر. أما الصافي فنخصم منه أولًا أشهر الشغور ومصروفات المالك. ولا نحتسب ضريبة الدخل على الإيجار ولا زيادة سعر العقار." : "Gross yield is 12 months of rent divided by the price. For net yield we first take off the empty months and the owner's costs. Income tax on the rent and any rise in the price are not included."}</p>
      </ToolSection>
      <ToolLead
        toolId="tool_yield"
        title={isAr ? "تبحث عن عائد أعلى؟" : "Looking for a better yield?"}
        text={isAr ? "أخبرنا كيف نتواصل معك، وسيرسل إليك أحد مستشارينا وحدات مؤجرة متاحة للبيع مع إيجارها الحالي." : "Tell us how to reach you. An advisor will send units for sale that already have a tenant, with the rent they bring in."}
        cta={isAr ? "أرسل لي الخيارات" : "Send me options"}
        summary={`Rental yield calculator\nInvestor\nPrice range: ${priceBand(price)}\nNet yield band: ${yieldBand(ready ? y.net : 0)}`}
        whatsappText={isAr ? "مرحبًا PLACES، أبحث عن عقار مؤجر للاستثمار." : "Hello PLACES, I'm looking for a rented property to invest in."}
      />
    </ToolPage>
  );
}
