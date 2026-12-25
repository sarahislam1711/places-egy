import { useState } from "react";
import { Link } from "wouter";
import { ChoiceField, NumberField, ResultPanel, ResultRow, toolInput } from "@/components/tools/ToolFields";
import { ToolLead } from "@/components/tools/ToolLead";
import { ToolPage, ToolSection, useToolTracking } from "@/components/tools/ToolPage";
import { useLang } from "@/lib/ui-text";
import { saleTax, saleTaxDeadline } from "@/lib/tool-calc";

const n = (x: number) => Math.round(x).toLocaleString("en-US");
const priceBand = (p: number) => (p <= 0 ? "none" : p < 5e6 ? "under-5m" : p < 15e6 ? "5m-15m" : p < 50e6 ? "15m-50m" : "50m-plus");

export default function PropertySaleTaxCalculatorPage() {
  const { isAr, href: L } = useLang();
  const [price, setPrice] = useState(10_000_000);
  const [date, setDate] = useState("");
  const [seller, setSeller] = useState<"person" | "company">("person");
  const [buyer, setBuyer] = useState<"other" | "family">("other");
  const [kind, setKind] = useState<"office" | "home" | "shop" | "land">("office");

  const { touch } = useToolTracking("tool_sale_tax", { price_band: priceBand(price), property: kind, seller, buyer });
  const on = <T,>(set: (v: T) => void) => (v: T) => { touch(); set(v); };
  const money = (x: number) => (isAr ? `${n(x)} ج.م` : `EGP ${n(x)}`);
  const company = seller === "company";
  const exempt = !company && buyer === "family";
  const tax = exempt ? 0 : saleTax(price);
  const deadline = saleTaxDeadline(date);
  const deadlineText = deadline && new Date(`${deadline}T12:00:00Z`).toLocaleDateString(isAr ? "ar-EG-u-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <ToolPage
      slug="property-sale-tax-calculator"
      inputs={
        <>
          <NumberField label={isAr ? "السعر المكتوب في العقد" : "Price in the contract"} unit={isAr ? "ج.م" : "EGP"} value={price} onChange={on(setPrice)} />
          <label className="block">
            <span className="mb-2 block text-base font-semibold text-primary">{isAr ? "تاريخ البيع" : "Date of the sale"}</span>
            <input type="date" className={toolInput} value={date} onChange={(e) => on(setDate)(e.target.value)} />
            <span className="mt-2 block text-sm text-muted-foreground">{isAr ? "لمعرفة آخر موعد للسداد" : "To work out the last day to pay"}</span>
          </label>
          <ChoiceField
            label={isAr ? "نوع العقار" : "Property"}
            value={kind}
            onChange={on(setKind)}
            options={[
              { value: "office", label: isAr ? "مكتب" : "Office" },
              { value: "home", label: isAr ? "شقة أو منزل" : "Apartment or house" },
              { value: "shop", label: isAr ? "محل" : "Shop" },
              { value: "land", label: isAr ? "أرض للبناء" : "Building land" },
            ]}
          />
          <ChoiceField
            label={isAr ? "البائع" : "Seller"}
            value={seller}
            onChange={on(setSeller)}
            options={[
              { value: "person", label: isAr ? "فرد" : "A person" },
              { value: "company", label: isAr ? "شركة" : "A company" },
            ]}
          />
          <ChoiceField
            label={isAr ? "المشتري" : "Buyer"}
            value={buyer}
            onChange={on(setBuyer)}
            options={[
              { value: "other", label: isAr ? "شخص آخر أو شركة" : "Anyone else" },
              { value: "family", label: isAr ? "أحد الأصول أو الفروع أو الزوج" : "Seller's parent, child or spouse" },
            ]}
          />
        </>
      }
      result={
        company ? (
          <ResultPanel
            label={isAr ? "البائع شركة" : "The seller is a company"}
            value={isAr ? "استشر مختصًا" : "Ask an adviser"}
            note={isAr ? "تخضع أرباح الشركات لضريبة مختلفة، وهذه الحاسبة مخصصة لبيع الأفراد. استشر مستشارك الضريبي قبل توقيع العقد." : "Companies are taxed on their profits, and this calculator covers sales by individuals. Speak to your tax adviser before you sign."}
          />
        ) : (
          <ResultPanel
            label={isAr ? "الضريبة المستحقة على البائع" : "Tax the seller owes"}
            value={price ? money(tax) : "—"}
            note={
              !price ? (isAr ? "أدخل السعر لترى الضريبة." : "Enter the price to see the tax.")
              : exempt ? (isAr ? "لا تخضع التصرفات للأصول أو الفروع أو الأزواج لهذه الضريبة." : "Transfers to parents, grandparents, children, grandchildren or a spouse are outside this tax.")
              : isAr ? "2.5% من كامل السعر دون أي خصم." : "2.5% of the full price, with no deductions."
            }
          >
            {price > 0 && (
              <>
                <ResultRow label={isAr ? "سعر البيع" : "Sale price"} value={money(price)} />
                <ResultRow label={isAr ? "المتبقي للبائع بعد الضريبة" : "Left for the seller after tax"} value={money(price - tax)} strong />
                {!exempt && <ResultRow label={isAr ? "آخر موعد للسداد" : "Last day to pay"} value={deadlineText || (isAr ? "بعد البيع بـ 60 يومًا" : "60 days after the sale")} />}
              </>
            )}
          </ResultPanel>
        )
      }
    >
      <ToolLead
        toolId="tool_sale_tax"
        title={isAr ? "كم يساوي مكتبك اليوم؟" : "What is your office worth today?"}
        text={isAr ? "أرسل بياناتك ليراجع أحد مستشارينا الأسعار الحالية لمكاتب مشابهة في منطقتك، ويخبرك بالسعر الذي يمكن طلبه. دون أي تكلفة." : "Send your details and an advisor will check current prices for similar offices in your area and tell you what you could ask for. There is no charge."}
        cta={isAr ? "اطلب تقدير السعر" : "Get a price estimate"}
        summary={`Property sale tax calculator\nWants a price estimate to sell\nProperty: ${kind}\nSeller: ${seller}\nPrice range: ${priceBand(price)}`}
        whatsappText={isAr ? "مرحبًا PLACES، أريد بيع مكتبي ومعرفة السعر المناسب له." : "Hello PLACES, I want to sell my office and find out what it is worth."}
      />
      <ToolSection title={isAr ? "كيف تُحسب الضريبة" : "How the tax is worked out"}>
        {isAr ? (
          <>
            <p>ضريبة التصرفات العقارية 2.5% من إجمالي السعر المكتوب في العقد، ولا يُخصم منها سعر الشراء الأصلي أو تكلفة التشطيب أو العمولة. على سبيل المثال، 10,000,000 × 2.5% = <strong>250,000 ج.م</strong>.</p>
            <p>يسددها البائع خلال 60 يومًا من تاريخ البيع وفق القانون 151 لسنة 2026، المطبق منذ 29 يوليو 2026. وتسري النسبة نفسها مهما تعددت مرات البيع، ما لم تثبت مصلحة الضرائب أن البائع يتاجر في العقارات.</p>
          </>
        ) : (
          <>
            <p>The real estate disposal tax is 2.5% of the full price in the contract. The original purchase price, fit-out and commission are not deducted. For example, EGP 10,000,000 × 2.5% = <strong>EGP 250,000</strong>.</p>
            <p>The seller pays it within 60 days of the sale under Law 151 of 2026, in force since 29 July 2026. The same rate applies however many properties you sell, unless the Tax Authority shows that you trade in property.</p>
          </>
        )}
      </ToolSection>
      <ToolSection title={isAr ? "تكاليف أخرى عند البيع" : "Other costs when you sell"}>
        {isAr ? (
          <p>هذه الضريبة منفصلة عن الضريبة العقارية السنوية، وعن رسوم التسجيل وعمولة الوسيط. اتفق في العقد على من يتحمل كل بند. ولمعرفة كيف نبيع المكاتب، راجع <Link href={L("/services/property-resale")}>خدمة إعادة بيع العقارات</Link>.</p>
        ) : (
          <p>This is separate from the annual property tax, registration fees and the broker's commission. Agree in the contract who pays each one. To see how we sell offices, read about our <Link href={L("/services/property-resale")}>property resale service</Link>.</p>
        )}
      </ToolSection>
    </ToolPage>
  );
}
