import { useState } from "react";
import { ChoiceField, DecimalField, ResultPanel, ResultRow } from "@/components/tools/ToolFields";
import { ToolPage, ToolSection, ToolTable, useToolTracking } from "@/components/tools/ToolPage";
import { useLang } from "@/lib/ui-text";
import { AREA_UNIT_KEYS, convertArea, type AreaUnit } from "@/lib/tool-calc";

const UNITS: Record<"en" | "ar", Record<AreaUnit, string>> = {
  en: { sqm: "Square metres", feddan: "Feddan", qirat: "Qirat", sahm: "Sahm", sqft: "Square feet", acre: "Acres", hectare: "Hectares" },
  ar: { sqm: "متر مربع", feddan: "فدان", qirat: "قيراط", sahm: "سهم", sqft: "قدم مربع", acre: "أكر", hectare: "هكتار" },
};

/** Two decimals, more for small numbers. */
const n = (x: number) => x.toLocaleString("en-US", x !== 0 && Math.abs(x) < 1 ? { maximumSignificantDigits: 3 } : { maximumFractionDigits: 2 });

export default function AreaConverterPage() {
  const { isAr } = useLang();
  const u = isAr ? UNITS.ar : UNITS.en;
  const [amount, setAmount] = useState(1);
  const [from, setFrom] = useState<AreaUnit>("qirat");
  const { touch } = useToolTracking("tool_area", { from_unit: from });
  const on = <T,>(set: (v: T) => void) => (v: T) => { touch(); set(v); };
  const main: AreaUnit = from === "sqm" ? "feddan" : "sqm";

  return (
    <ToolPage
      slug="feddan-qirat-converter"
      gated={false}
      inputs={
        <>
          <DecimalField label={isAr ? "المساحة" : "Area"} value={amount} onChange={on(setAmount)} />
          <ChoiceField label={isAr ? "الوحدة" : "Unit"} value={from} onChange={on(setFrom)} options={AREA_UNIT_KEYS.map((k) => ({ value: k, label: u[k] }))} />
        </>
      }
      result={
        <ResultPanel label={isAr ? `${n(amount)} ${u[from]} يساوي` : `${n(amount)} ${u[from].toLowerCase()} is`} value={n(convertArea(amount, from, main))} note={u[main]}>
          {AREA_UNIT_KEYS.filter((k) => k !== from && k !== main).map((k) => (
            <ResultRow key={k} label={u[k]} value={n(convertArea(amount, from, k))} />
          ))}
        </ResultPanel>
      }
    >
      <ToolSection title={isAr ? "القيراط كام متر؟ جدول سريع" : "Qirat to square metres"}>
        <ToolTable
          head={isAr ? ["قيراط", "متر مربع", "فدان"] : ["Qirat", "Square metres", "Feddan"]}
          rows={[1, 2, 3, 4, 6, 8, 12, 24].map((q) => [String(q), n(convertArea(q, "qirat", "sqm")), n(convertArea(q, "qirat", "feddan"))])}
        />
      </ToolSection>
      <ToolSection title={isAr ? "الفدان كام متر؟ جدول سريع" : "Feddan to square metres"}>
        <ToolTable
          head={isAr ? ["فدان", "متر مربع", "قيراط"] : ["Feddan", "Square metres", "Qirat"]}
          rows={[0.25, 0.5, 1, 2, 5, 10].map((f) => [n(f), n(convertArea(f, "feddan", "sqm")), n(convertArea(f, "feddan", "qirat"))])}
        />
        <p>{isAr ? "الفدان وحدة قياس الأراضي في مصر، وينقسم إلى 24 قيراطًا، وكل قيراط إلى 24 سهمًا. وعند شراء أرض، اعتمد المساحة المكتوبة بالمتر المربع في العقد." : "The feddan is Egypt's unit for land. It has 24 qirat, and each qirat has 24 sahm. When you buy land, rely on the square metres written in the contract."}</p>
      </ToolSection>
    </ToolPage>
  );
}
