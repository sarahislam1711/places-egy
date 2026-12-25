import { useState } from "react";
import { Link } from "wouter";
import { ChoiceField, NumberField, ResultPanel, ResultRow } from "@/components/tools/ToolFields";
import { ToolLead } from "@/components/tools/ToolLead";
import { ToolPage, ToolSection, ToolTable, useFromLink, useToolTracking } from "@/components/tools/ToolPage";
import { useLang } from "@/lib/ui-text";
import { FIT_OUT_LEVELS, FIT_OUT_SHARES, fitOutCost, type FitOutLevel, type Range } from "@/lib/tool-calc";

const n = (x: number) => Math.round(x).toLocaleString("en-US");
const sizeBand = (m: number) => (m <= 0 ? "none" : m <= 100 ? "1-100" : m <= 250 ? "101-250" : m <= 500 ? "251-500" : "500+");
const LEVELS = Object.keys(FIT_OUT_LEVELS) as FitOutLevel[];

const TEXT = {
  en: {
    level: { basic: "Basic", mid: "Mid-range", premium: "Premium" },
    what: {
      basic: "Painted walls, vinyl or ceramic floors, standard lighting, ready-made furniture",
      mid: "Sound-treated partitions, LED lighting, carpet tiles or LVT, branded reception",
      premium: "Custom joinery, high-end furniture, built-in screens and sound, upgraded air conditioning",
    },
    item: { hvac: "Air conditioning and electrical", partitions: "Partitions and doors", furniture: "Furniture", flooring: "Flooring", lighting: "Ceilings and lighting", it: "IT, screens and sound", reception: "Reception and branding", permits: "Permits and site changes" },
  },
  ar: {
    level: { basic: "أساسي", mid: "متوسط", premium: "فاخر" },
    what: {
      basic: "حوائط مدهونة، أرضيات فينيل أو سيراميك، إضاءة قياسية، أثاث جاهز",
      mid: "قواطع عازلة للصوت، إضاءة LED، موكيت أو LVT، استقبال بهوية الشركة",
      premium: "نجارة مخصصة، أثاث فاخر، شاشات وأنظمة صوت مدمجة، تكييف مُحسَّن",
    },
    item: { hvac: "التكييف والكهرباء", partitions: "القواطع والأبواب", furniture: "الأثاث", flooring: "الأرضيات", lighting: "الأسقف والإضاءة", it: "تكنولوجيا المعلومات والشاشات", reception: "الاستقبال والهوية", permits: "التصاريح وتعديلات الموقع" },
  },
};

export default function FitOutCostCalculatorPage() {
  const { isAr, href: L } = useLang();
  const t = isAr ? TEXT.ar : TEXT.en;
  const [sqm, setSqm] = useState(180);
  const [level, setLevel] = useState<FitOutLevel>("mid");
  const [building, setBuilding] = useState<"modern" | "older">("modern");
  useFromLink("sqm", setSqm);

  const { touch } = useToolTracking("tool_fit_out", { size_band: sizeBand(sqm), level, building });
  const on = <T,>(set: (v: T) => void) => (v: T) => { touch(); set(v); };
  const money = (r: Range) => (isAr ? `${n(r.low)} – ${n(r.high)} ج.م` : `EGP ${n(r.low)} – ${n(r.high)}`);
  const c = fitOutCost(sqm, level, building === "older");
  const items = Object.entries(FIT_OUT_SHARES) as [keyof typeof FIT_OUT_SHARES, number][];

  return (
    <ToolPage
      slug="office-fit-out-cost-calculator"
      carry={{ sqm }}
      inputs={
        <>
          <NumberField label={isAr ? "مساحة المكتب" : "Office size"} unit={isAr ? "م²" : "m²"} value={sqm} onChange={on(setSqm)} />
          <ChoiceField label={isAr ? "مستوى التشطيب" : "Finish"} hint={t.what[level]} value={level} onChange={on(setLevel)} options={LEVELS.map((v) => ({ value: v, label: t.level[v] }))} />
          <ChoiceField
            label={isAr ? "المبنى" : "Building"}
            hint={isAr ? "ترتفع التكلفة بنسبة 20% إلى 30% في المباني القديمة أو الصغيرة." : "Older or smaller buildings cost 20% to 30% more."}
            value={building}
            onChange={on(setBuilding)}
            options={[
              { value: "modern", label: isAr ? "مبنى إداري حديث" : "Modern office building" },
              { value: "older", label: isAr ? "مبنى قديم أو صغير" : "Older or small building" },
            ]}
          />
        </>
      }
      result={
        <ResultPanel
          label={isAr ? "الميزانية التي تخطط لها" : "Budget to plan for"}
          value={sqm ? (isAr ? `${n(c.budget.low)} – ${n(c.budget.high)}` : `${n(c.budget.low)} – ${n(c.budget.high)}`) : "—"}
          note={sqm ? (isAr ? "بالجنيه المصري، شاملة المبلغ الاحتياطي." : "In Egyptian pounds, with money kept aside.") : isAr ? "أدخل المساحة لترى الميزانية." : "Enter the size to see the budget."}
        >
          {sqm > 0 && (
            <>
              <ResultRow strong label={isAr ? "أعمال التشطيب" : "Fit-out work"} value={money(c.cost)} />
              <ResultRow label={isAr ? "احتياطي 10% إلى 15%" : "Kept aside, 10% to 15%"} value={money(c.spare)} />
              {items.slice(0, 3).map(([k, pct]) => <ResultRow key={k} label={t.item[k]} value={money(c.share(pct))} />)}
              <ResultRow label={isAr ? "إزالة التشطيب عند نهاية العقد" : "Removing it when you leave"} value={money(c.removal)} />
            </>
          )}
        </ResultPanel>
      }
    >
      <ToolSection title={isAr ? "سعر المتر حسب مستوى التشطيب" : "Price per m² by finish"}>
        <ToolTable
          head={isAr ? ["المستوى", "ج.م للمتر", "ما تحصل عليه"] : ["Finish", "EGP per m²", "What you get"]}
          rows={LEVELS.map((v) => [t.level[v], `${n(FIT_OUT_LEVELS[v].low)} – ${n(FIT_OUT_LEVELS[v].high)}`, t.what[v]])}
        />
        {isAr ? (
          <p>هذه أسعار مقاولين محليين في 2026 لوحدات كور آند شل. أما المشروعات المنفذة وفق معايير الشركات الدولية فتكلفتها أعلى بكثير. راجع <Link href={L("/guides/office-fit-out-costs-cairo")}>دليل تكاليف التشطيب</Link>.</p>
        ) : (
          <p>These are 2026 prices from local contractors for core and shell units. Projects built to international corporate standards cost far more. The <Link href={L("/guides/office-fit-out-costs-cairo")}>fit-out cost guide</Link> explains why.</p>
        )}
      </ToolSection>
      <ToolSection title={isAr ? "توزيع ميزانية التشطيب" : "Where the money goes"}>
        <ToolTable head={isAr ? ["البند", "النسبة من الميزانية"] : ["Item", "Share of the budget"]} rows={items.map(([k, pct]) => [t.item[k], `${pct}%`])} />
        <p>{isAr ? "تلزمك أغلب عقود الإيجار بإعادة الوحدة إلى حالتها الأصلية عند المغادرة. تكلفة ذلك نحو 25% إلى 35% من التشطيب، فتفاوض على هذا البند قبل التوقيع." : "Most leases ask you to return the unit as you found it. That costs about 25% to 35% of the fit-out, so negotiate it before you sign."}</p>
      </ToolSection>
      <ToolLead
        toolId="tool_fit_out"
        title={isAr ? "تفضل مكتبًا جاهزًا؟" : "Would a finished office cost less?"}
        text={isAr ? "أخبرنا كيف نتواصل معك، وسيرسل إليك أحد مستشارينا مكاتب جاهزة ونصف تشطيب بالمساحة نفسها لتقارن التكلفة." : "Tell us how to reach you. An advisor will send finished and unfinished offices of this size so you can compare the cost."}
        cta={isAr ? "أرسل لي الخيارات" : "Send me options"}
        summary={`Office fit-out cost calculator\nSize: ${sqm} m²\nFinish: ${level}\nBuilding: ${building}\nBudget: EGP ${n(c.budget.low)} to ${n(c.budget.high)}`}
        whatsappText={isAr ? `مرحبًا PLACES، أبحث عن مكتب بمساحة ${n(sqm)} م² وأريد مقارنة المكاتب الجاهزة بتكلفة التشطيب.` : `Hello PLACES, I need an office of about ${n(sqm)} m² and want to compare finished offices with the cost of fitting one out.`}
      />
    </ToolPage>
  );
}
