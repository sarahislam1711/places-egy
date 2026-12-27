import { useState } from "react";
import { Link } from "wouter";
import { ChoiceField, DecimalField, NumberField, ResultPanel, ResultRow } from "@/components/tools/ToolFields";
import { ToolLead } from "@/components/tools/ToolLead";
import { ToolPage, ToolSection, ToolTable, useToolTracking } from "@/components/tools/ToolPage";
import { useLang } from "@/lib/ui-text";
import { BUY_RENT, buyOrRent } from "@/lib/tool-calc";

const n = (x: number) => Math.round(x).toLocaleString("en-US");
const nearest = (x: number) => n(Math.round(x / 10_000) * 10_000);
const priceBand = (p: number) => (p <= 0 ? "none" : p < 5e6 ? "under-5m" : p < 15e6 ? "5m-15m" : p < 50e6 ? "15m-50m" : "50m-plus");

export default function BuyOrRentCalculatorPage() {
  const { isAr, href: L } = useLang();
  const [price, setPrice] = useState(24_000_000);
  const [rent, setRent] = useState(225_000);
  const [stay, setStay] = useState(7);
  const [downPct, setDownPct] = useState(40);
  const [rate, setRate] = useState(22);
  const [cashReturn, setCashReturn] = useState(15);
  const [priceGrowth, setPriceGrowth] = useState(7);
  const [rentGrowth, setRentGrowth] = useState(8);

  const { touch } = useToolTracking("tool_buy_rent", { price_band: priceBand(price), stay, down_pct: downPct });
  const on = <T,>(set: (v: T) => void) => (v: T) => { touch(); set(v); };
  const money = (x: number) => (isAr ? `${nearest(x)} ج.م` : `EGP ${nearest(x)}`);
  const ready = price > 0 && rent > 0;
  const r = buyOrRent({ price, rent, downPct, rate, cashReturn, priceGrowth, rentGrowth });
  const end = r.rows[stay - 1];
  const buying = end.ahead > 0;
  const yearsAr = (y: number) => (y <= 10 ? `${y} سنوات` : `${y} سنة`);

  return (
    <ToolPage
      slug="buy-or-rent-calculator"
      inputs={
        <>
          <div className="grid gap-6 sm:grid-cols-2">
            <NumberField label={isAr ? "سعر المكتب" : "Office price"} unit={isAr ? "ج.م" : "EGP"} value={price} onChange={on(setPrice)} />
            <NumberField label={isAr ? "إيجار مكتب مماثل شهريًا" : "Rent for a similar one"} hint={isAr ? undefined : "Per month"} unit={isAr ? "ج.م" : "EGP"} value={rent} onChange={on(setRent)} />
          </div>
          <ChoiceField label={isAr ? "مدة بقائك في المكتب" : "How long you will stay"} value={stay} onChange={on(setStay)} options={[3, 5, 7, 10, 15].map((v) => ({ value: v, label: isAr ? yearsAr(v) : `${v} years` }))} />
          <ChoiceField label={isAr ? "المقدم" : "Down payment"} value={downPct} onChange={on(setDownPct)} options={[{ value: 25, label: "25%" }, { value: 40, label: "40%" }, { value: 60, label: "60%" }, { value: 100, label: isAr ? "نقدًا بالكامل" : "All cash" }]} />
          <div className="grid gap-6 sm:grid-cols-2">
            <DecimalField label={isAr ? "فائدة القرض سنويًا" : "Loan interest a year"} unit="%" max={100} value={rate} onChange={on(setRate)} />
            <DecimalField label={isAr ? "عائد أموالك في مكان آخر" : "What your cash could earn"} unit="%" max={100} value={cashReturn} onChange={on(setCashReturn)} />
            <DecimalField label={isAr ? "زيادة سعر المكتب سنويًا" : "Office price growth a year"} unit="%" max={100} value={priceGrowth} onChange={on(setPriceGrowth)} />
            <DecimalField label={isAr ? "زيادة الإيجار سنويًا" : "Rent increase a year"} unit="%" max={100} value={rentGrowth} onChange={on(setRentGrowth)} />
          </div>
        </>
      }
      result={
        <ResultPanel
          label={isAr ? `الأفضل ماليًا بعد ${yearsAr(stay)}` : `Better after ${stay} years`}
          value={!ready ? "—" : buying ? (isAr ? "الشراء" : "Buying") : isAr ? "الإيجار" : "Renting"}
          note={!ready ? (isAr ? "أدخل السعر والإيجار لترى النتيجة." : "Enter the price and the rent to see the result.") : isAr ? `بفارق نحو ${money(Math.abs(end.ahead))}.` : `By about ${money(Math.abs(end.ahead))}.`}
        >
          {ready && (
            <>
              <ResultRow strong label={isAr ? "الشراء يتفوق من" : "Buying wins from"} value={r.breakEven ? (isAr ? `السنة ${r.breakEven}` : `Year ${r.breakEven}`) : isAr ? `ليس خلال ${BUY_RENT.horizon} سنة` : `Not within ${BUY_RENT.horizon} years`} />
              {downPct < 100 && <ResultRow label={isAr ? `القسط الشهري لمدة ${BUY_RENT.loanYears} سنوات` : `Loan payment a month, for ${BUY_RENT.loanYears} years`} value={money(r.monthly)} />}
              <ResultRow label={isAr ? "إجمالي ما تدفعه عند الشراء" : "Paid in total if you buy"} value={money(end.paidBuying)} />
              <ResultRow label={isAr ? "إجمالي ما تدفعه عند الإيجار" : "Paid in total if you rent"} value={money(end.paidRenting)} />
              <ResultRow label={isAr ? "قيمة المكتب حينها" : "Office worth by then"} value={money(end.worth)} />
              {end.loan > 1 && <ResultRow label={isAr ? "المتبقي من القرض" : "Loan still owed"} value={money(end.loan)} />}
            </>
          )}
        </ResultPanel>
      }
    >
      <ToolSection title={isAr ? "كيف نقارن بين الشراء والإيجار" : "How buying and renting are compared"}>
        {isAr ? (
          <>
            <p>يكلف الشراء عادةً أكثر في السنوات الأولى. نحسب المبلغ الإضافي الذي يدفعه المشتري كل شهر، وما كان سيصبح عليه لو استُثمر بالعائد الذي أدخلته. ثم نقارنه بقيمة المكتب بعد خصم المتبقي من القرض.</p>
            <p>نحتسب {BUY_RENT.closing}% من السعر لتكاليف إتمام الشراء، و{BUY_RENT.ownerCosts}% سنويًا للضريبة العقارية والتأمين. ولا نحتسب رسوم الخدمات والتشطيب لأنها واحدة في الحالتين، ولا تكلفة البيع لاحقًا.</p>
          </>
        ) : (
          <>
            <p>Buying usually costs more in the first years. We take the extra a buyer pays each month and work out what it would have grown to at the return you entered. Then we compare that with the value of the office, minus the loan still owed.</p>
            <p>We add closing costs of {BUY_RENT.closing}% of the price, and {BUY_RENT.ownerCosts}% a year for property tax and insurance. Service charges and fit-out are left out because they are the same either way. The cost of selling later is not included.</p>
          </>
        )}
      </ToolSection>
      <ToolSection title={isAr ? "مثال من الشيخ زايد" : "An example from Sheikh Zayed"}>
        <p>{isAr ? "مكتب 300 م² سعره 24 مليون ج.م، وإيجاره 225,000 ج.م شهريًا، مع مقدم 40% وفائدة 22%." : "A 300 m² office costs EGP 24 million to buy or EGP 225,000 a month to rent, with 40% down and a 22% loan."}</p>
        <ToolTable
          head={isAr ? ["عائد أموالك سنويًا", "الشراء يتفوق من"] : ["Your cash could earn", "Buying wins from"]}
          rows={[10, 15, 20].map((v) => {
            const y = buyOrRent({ price: 24e6, rent: 225e3, downPct: 40, rate: 22, rentGrowth: 8, priceGrowth: 7, cashReturn: v }).breakEven;
            return [isAr ? `${v}%` : `${v}% a year`, y ? (isAr ? `السنة ${y}` : `Year ${y}`) : isAr ? `ليس خلال ${BUY_RENT.horizon} سنة` : `Not within ${BUY_RENT.horizon} years`];
          })}
        />
        {isAr ? <p>التفاصيل كاملة في <Link href={L("/guides/buy-vs-rent-office-cairo")}>دليل شراء المكتب أو إيجاره</Link>.</p> : <p>The <Link href={L("/guides/buy-vs-rent-office-cairo")}>buy or rent guide</Link> has the full working. Not sure between a new office and a resale one? Our <Link href="/faqs/rent-buy-resale">rent, buy or resale FAQ</Link> compares them.</p>}
      </ToolSection>
      <ToolLead
        toolId="tool_buy_rent"
        title={isAr ? "قارن بين مكاتب حقيقية" : "Compare real offices"}
        text={isAr ? "أخبرنا كيف نتواصل معك، وسيرسل إليك أحد مستشارينا مكاتب للبيع وأخرى للإيجار في المنطقة نفسها." : "Tell us how to reach you. An advisor will send offices for sale and for rent in the same area, side by side."}
        cta={isAr ? "أرسل لي الخيارات" : "Send me options"}
        summary={`Buy or rent calculator\nPrice range: ${priceBand(price)}\nStay: ${stay} years\nDown payment: ${downPct}%\nResult: ${ready ? (buying ? "buying ahead" : "renting ahead") : "none"}`}
        whatsappText={isAr ? "مرحبًا PLACES، أريد المقارنة بين شراء مكتب وإيجاره." : "Hello PLACES, I'm deciding between buying and renting an office."}
      />
    </ToolPage>
  );
}
