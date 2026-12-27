import { useState } from "react";
import { Link } from "wouter";
import { ChoiceField, DecimalField, NumberField, ResultPanel, ResultRow } from "@/components/tools/ToolFields";
import { ToolLead } from "@/components/tools/ToolLead";
import { ToolPage, ToolSection, ToolTable, useToolTracking } from "@/components/tools/ToolPage";
import { useLang } from "@/lib/ui-text";
import { monthlyPayment, mortgage } from "@/lib/tool-calc";

const n = (x: number) => Math.round(x).toLocaleString("en-US");
const priceBand = (p: number) => (p <= 0 ? "none" : p < 5e6 ? "under-5m" : p < 15e6 ? "5m-15m" : p < 50e6 ? "15m-50m" : "50m-plus");
const TERMS = [5, 7, 10, 15, 20];

export default function MortgageCalculatorPage() {
  const { isAr, href: L } = useLang();
  const [price, setPrice] = useState(10_000_000);
  const [down, setDown] = useState(40);
  const [rate, setRate] = useState(22);
  const [years, setYears] = useState(7);

  const { touch } = useToolTracking("tool_mortgage", { price_band: priceBand(price), down_pct: down, years });
  const on = <T,>(set: (v: T) => void) => (v: T) => { touch(); set(v); };
  const money = (x: number) => (isAr ? `${n(x)} ج.م` : `EGP ${n(x)}`);
  const m = mortgage(price, down, rate, years);

  return (
    <ToolPage
      slug="mortgage-calculator"
      inputs={
        <>
          <NumberField label={isAr ? "سعر العقار" : "Property price"} unit={isAr ? "ج.م" : "EGP"} value={price} onChange={on(setPrice)} />
          <ChoiceField label={isAr ? "المقدم" : "Down payment"} value={down} onChange={on(setDown)} options={[10, 20, 30, 40, 50].map((v) => ({ value: v, label: `${v}%` }))} />
          <DecimalField label={isAr ? "سعر الفائدة السنوي" : "Interest rate a year"} hint={isAr ? "من عرض البنك" : "From your bank's offer"} unit="%" max={100} value={rate} onChange={on(setRate)} />
          <ChoiceField label={isAr ? "مدة القرض" : "Loan length"} value={years} onChange={on(setYears)} options={TERMS.map((v) => ({ value: v, label: isAr ? `${v} ${v <= 10 ? "سنوات" : "سنة"}` : `${v} years` }))} />
        </>
      }
      result={
        <ResultPanel
          label={isAr ? "القسط الشهري" : "Monthly payment"}
          value={price ? money(m.monthly) : "—"}
          note={price ? undefined : isAr ? "أدخل السعر لترى القسط." : "Enter the price to see the payment."}
        >
          {price > 0 && (
            <>
              <ResultRow label={isAr ? "المقدم" : "Down payment"} value={money(m.down)} />
              <ResultRow label={isAr ? "مبلغ القرض" : "Amount borrowed"} value={money(m.loan)} />
              <ResultRow label={isAr ? "إجمالي الفوائد" : "Total interest"} value={money(m.interest)} />
              <ResultRow strong label={isAr ? "إجمالي ما تدفعه" : "Total you pay"} value={money(m.total)} />
            </>
          )}
        </ResultPanel>
      }
    >
      <ToolSection title={isAr ? "القسط الشهري لكل مليون جنيه" : "Monthly payment for each million borrowed"}>
        <ToolTable
          head={isAr ? ["المدة", "فائدة 8%", "فائدة 15%", "فائدة 22%"] : ["Loan length", "At 8%", "At 15%", "At 22%"]}
          rows={TERMS.map((y) => [isAr ? `${y} ${y <= 10 ? "سنوات" : "سنة"}` : `${y} years`, ...[8, 15, 22].map((r) => n(monthlyPayment(1_000_000, r, y * 12)))])}
        />
        <p>{isAr ? "المبالغ بالجنيه المصري. اضرب الرقم في عدد الملايين التي تقترضها لتحصل على تقدير سريع." : "Amounts are in Egyptian pounds. Multiply by the number of millions you borrow for a quick estimate."}</p>
      </ToolSection>
      <ToolSection title={isAr ? "كيف يُحسب القسط" : "How the payment is worked out"}>
        {isAr ? (
          <p>نستخدم طريقة القسط المتساوي. تُحسب الفائدة كل شهر على المبلغ المتبقي، فيذهب أغلب القسط في البداية إلى الفوائد. راجع عرض البنك لمعرفة الرسوم وما إذا كان سعر الفائدة ثابتًا. ولمقارنة القرض بالإيجار، اقرأ <Link href={L("/guides/buy-vs-rent-office-cairo")}>دليل شراء المكتب أو إيجاره</Link>.</p>
        ) : (
          <p>We use equal monthly payments. Interest is charged each month on what you still owe, so most of the first payments go to interest. Check your bank's offer for fees and whether the rate is fixed. To weigh a loan against renting, read our <Link href={L("/guides/buy-vs-rent-office-cairo")}>buy or rent guide</Link>. To choose between a new office and a resale one, see the <Link href="/faqs/rent-buy-resale">rent, buy or resale FAQ</Link>.</p>
        )}
      </ToolSection>
      <ToolLead
        toolId="tool_mortgage"
        title={isAr ? "تبحث عن مكتب للشراء؟" : "Looking for an office to buy?"}
        text={isAr ? "أخبرنا كيف نتواصل معك، وسيرسل إليك أحد مستشارينا مكاتب ضمن ميزانيتك، مع خطط تقسيط المطورين حيثما توفرت." : "Tell us how to reach you. An advisor will send offices in your budget, with developer payment plans where they are available."}
        cta={isAr ? "أرسل لي الخيارات" : "Send me options"}
        summary={`Mortgage calculator\nWants to buy\nPrice range: ${priceBand(price)}\nDown payment: ${down}%\nLoan: ${years} years`}
        whatsappText={isAr ? "مرحبًا PLACES، أبحث عن مكتب للشراء وأريد معرفة خيارات السداد." : "Hello PLACES, I'm looking for an office to buy and want to know the payment options."}
      />
    </ToolPage>
  );
}
