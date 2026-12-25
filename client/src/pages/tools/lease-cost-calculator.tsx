import { useState } from "react";
import { Link } from "wouter";
import { ChoiceField, DecimalField, NumberField, ResultPanel, ResultRow } from "@/components/tools/ToolFields";
import { ToolLead } from "@/components/tools/ToolLead";
import { ToolPage, ToolSection, useFromLink, useToolTracking } from "@/components/tools/ToolPage";
import { useLang } from "@/lib/ui-text";
import { leaseCost } from "@/lib/tool-calc";

const n = (x: number) => Math.round(x).toLocaleString("en-US");
const sizeBand = (m: number) => (m <= 0 ? "none" : m <= 100 ? "1-100" : m <= 250 ? "101-250" : m <= 500 ? "251-500" : "500+");

export default function LeaseCostCalculatorPage() {
  const { isAr, href: L } = useLang();
  const [sqm, setSqm] = useState(200);
  const [rent, setRent] = useState(900);
  const [service, setService] = useState(80);
  const [years, setYears] = useState(5);
  const [increase, setIncrease] = useState(10);
  const [freeMonths, setFreeMonths] = useState(3);
  useFromLink("sqm", setSqm);

  const { touch } = useToolTracking("tool_lease_cost", { size_band: sizeBand(sqm), years, increase, free_months: freeMonths });
  const on = <T,>(set: (v: T) => void) => (v: T) => { touch(); set(v); };
  const money = (x: number) => (isAr ? `${n(x)} ج.م` : `EGP ${n(x)}`);
  const c = leaseCost({ sqm, rent, service, years, increase, freeMonths });
  const ready = sqm > 0 && rent > 0;

  return (
    <ToolPage
      slug="lease-cost-calculator"
      carry={{ sqm }}
      inputs={
        <>
          <NumberField label={isAr ? "مساحة المكتب" : "Office size"} unit={isAr ? "م²" : "m²"} value={sqm} onChange={on(setSqm)} />
          <div className="grid gap-6 sm:grid-cols-2">
            <NumberField label={isAr ? "الإيجار للمتر شهريًا" : "Rent per m² a month"} unit={isAr ? "ج.م" : "EGP"} value={rent} onChange={on(setRent)} />
            <NumberField label={isAr ? "رسوم الخدمات للمتر شهريًا" : "Service charge per m²"} unit={isAr ? "ج.م" : "EGP"} value={service} onChange={on(setService)} />
          </div>
          <DecimalField label={isAr ? "الزيادة السنوية" : "Yearly increase"} hint={isAr ? "تُطبق على الإيجار ورسوم الخدمات" : "Applied to the rent and the service charge"} unit="%" max={100} value={increase} onChange={on(setIncrease)} />
          <ChoiceField label={isAr ? "مدة العقد" : "Lease length"} value={years} onChange={on(setYears)} options={[1, 3, 5, 7, 9].map((v) => ({ value: v, label: isAr ? (v === 1 ? "سنة" : `${v} سنوات`) : v === 1 ? "1 year" : `${v} years` }))} />
          <ChoiceField label={isAr ? "أشهر السماح" : "Rent-free months"} value={freeMonths} onChange={on(setFreeMonths)} options={[0, 1, 2, 3, 4, 6].map((v) => ({ value: v, label: v === 0 ? (isAr ? "لا يوجد" : "None") : String(v) }))} />
        </>
      }
      result={
        <ResultPanel
          label={isAr ? "ما ستدفعه طوال العقد" : "What you pay over the lease"}
          value={ready ? money(c.total) : "—"}
          note={ready ? undefined : isAr ? "أدخل المساحة والإيجار لترى النتيجة." : "Enter the size and the rent to see the result."}
        >
          {ready && (
            <>
              <ResultRow strong label={isAr ? "المتوسط الشهري" : "Average per month"} value={money(c.average)} />
              {freeMonths > 0 && <ResultRow label={isAr ? "ما توفره أشهر السماح" : "Saved by rent-free months"} value={money(c.saved)} />}
              {c.rows.map((r) => (
                <ResultRow key={r.year} label={isAr ? `السنة ${r.year}، شهريًا` : `Year ${r.year}, per month`} value={money(r.monthly)} />
              ))}
            </>
          )}
        </ResultPanel>
      }
    >
      <ToolSection title={isAr ? "كيف تُحسب التكلفة" : "How the cost is worked out"}>
        {isAr ? (
          <>
            <p>نجمع الإيجار ورسوم الخدمات للمتر، ونضرب الناتج في المساحة، ثم نضيف الزيادة السنوية كل عام. ونخصم إيجار أشهر السماح من السنة الأولى، مع بقاء رسوم الخدمات مستحقة.</p>
            <p>مثال: مكتب 200 م² بإيجار 900 ج.م ورسوم 80 ج.م للمتر يكلف 196,000 ج.م شهريًا في السنة الأولى. وبزيادة 10% سنويًا تصل التكلفة إلى نحو <strong>287,000 ج.م</strong> شهريًا في السنة الخامسة.</p>
          </>
        ) : (
          <>
            <p>We add the rent and service charge per m², multiply by the size, then apply the increase each year. Rent-free months come off the first year's rent. You still pay the service charge in those months.</p>
            <p>For example, a 200 m² office at EGP 900 rent and EGP 80 service charge per m² costs EGP 196,000 a month in year 1. With a 10% increase, year 5 costs about <strong>EGP 287,000</strong> a month.</p>
          </>
        )}
      </ToolSection>
      <ToolSection title={isAr ? "أين تتفاوض" : "Where to negotiate"}>
        {isAr ? (
          <p>خفض الزيادة السنوية يوفر أكثر كلما طالت مدة العقد. ويشرح <Link href={L("/guides/how-to-rent-office-cairo")}>دليل استئجار مكتب في القاهرة</Link> ما يمكن طلبه، وتجد متوسط الإيجار في كل منطقة في <Link href={L("/guides/office-rental-prices-cairo-2026")}>دليل أسعار الإيجار</Link>.</p>
        ) : (
          <p>A lower yearly increase saves more the longer the lease runs. Our guide to <Link href={L("/guides/how-to-rent-office-cairo")}>renting an office in Cairo</Link> covers what you can ask for, and the <Link href={L("/guides/office-rental-prices-cairo-2026")}>rental price guide</Link> has the going rent in each area.</p>
        )}
      </ToolSection>
      <ToolLead
        toolId="tool_lease_cost"
        title={isAr ? "هل العرض مناسب؟" : "Is your offer a fair one?"}
        text={isAr ? "أرسل بياناتك ليقارن أحد مستشارينا العرض بالإيجارات الحالية في المنطقة نفسها. الخدمة مجانية للمستأجرين." : "Send your details and an advisor will compare the offer with current rents in the same area. Free for tenants."}
        cta={isAr ? "راجعوا عرضي" : "Check my offer"}
        summary={`Lease cost calculator\nSize: ${sqm} m²\nRent: EGP ${n(rent)} per m² a month, service charge EGP ${n(service)}\nLease: ${years} years, ${increase}% a year, ${freeMonths} rent-free months`}
        whatsappText={isAr ? `مرحبًا PLACES، لدي عرض إيجار لمكتب مساحته ${n(sqm)} م² وأريد مراجعته.` : `Hello PLACES, I have a rental offer for a ${n(sqm)} m² office and would like you to check it.`}
      />
    </ToolPage>
  );
}
