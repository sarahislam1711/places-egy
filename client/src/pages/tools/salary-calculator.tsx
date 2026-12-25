import { useState } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { ChoiceField, NumberField, ResultPanel, ResultRow } from "@/components/tools/ToolFields";
import { ToolLead } from "@/components/tools/ToolLead";
import { ToolPage, ToolSection, ToolTable, teamBand, useFromLink, useToolTracking } from "@/components/tools/ToolPage";
import { useLang } from "@/lib/ui-text";
import { INSURANCE, SQM_PER_PERSON, rateYearFor, salaryFromGross, salaryFromNet, type RateYear } from "@/lib/tool-calc";

const n = (x: number) => Math.round(x).toLocaleString("en-US");
const pct = (x: number) => `${Number((x * 100).toFixed(2))}%`;

export default function SalaryCalculatorPage() {
  const { isAr, href: L } = useLang();
  const [mode, setMode] = useState<"gross" | "net">("gross");
  const [amount, setAmount] = useState(25_000);
  const [team, setTeam] = useState(1);
  useFromLink("team", setTeam);
  const [year, setYear] = useState<RateYear>(() => rateYearFor(new Date()));

  const s = mode === "gross" ? salaryFromGross(amount, year) : salaryFromNet(amount, year);
  const people = Math.min(5000, team);
  // The salary itself is never tracked or sent.
  const { touch } = useToolTracking("tool_salary", { mode, team_band: teamBand(people), rate_year: year });
  const on = <T,>(set: (v: T) => void) => (v: T) => { touch(); set(v); };
  const money = (x: number) => (isAr ? `${n(x)} ج.م` : `EGP ${n(x)}`);
  const space = people * SQM_PER_PERSON.open;
  const spaceTo = people * SQM_PER_PERSON.private;
  const cur = INSURANCE[year];

  return (
    <ToolPage
      slug="salary-calculator"
      carry={people > 1 ? { team: people, sqm: space } : undefined}
      inputs={
        <>
          <ChoiceField
            label={isAr ? "أريد أن أبدأ من" : "Start from"}
            value={mode}
            onChange={on(setMode)}
            options={[
              { value: "gross", label: isAr ? "الراتب الإجمالي" : "Gross salary" },
              { value: "net", label: isAr ? "الراتب الصافي" : "Net salary" },
            ]}
          />
          <NumberField
            label={mode === "gross" ? (isAr ? "الراتب الإجمالي الشهري" : "Gross salary per month") : isAr ? "الراتب الصافي الشهري" : "Net salary per month"}
            unit={isAr ? "ج.م" : "EGP"}
            value={amount}
            onChange={on(setAmount)}
          />
          <NumberField label={isAr ? "عدد الموظفين بهذا الراتب" : "Employees on this salary"} value={team} onChange={on(setTeam)} />
          <ChoiceField
            label={isAr ? "سنة الحساب" : "Rates for"}
            value={year}
            onChange={on(setYear)}
            options={[{ value: 2026 as RateYear, label: "2026" }, { value: 2027 as RateYear, label: "2027" }]}
            hint={isAr ? "تتغير حدود التأمينات ونسبها في 1 يناير 2027." : "Insurance limits and rates change on 1 January 2027."}
          />
        </>
      }
      result={
        <ResultPanel
          label={mode === "gross" ? (isAr ? "صافي الراتب الشهري" : "Net salary per month") : isAr ? "الراتب الإجمالي المطلوب" : "Gross salary needed"}
          value={amount ? money(mode === "gross" ? s.net : s.gross) : "—"}
          note={amount ? undefined : isAr ? "أدخل الراتب لترى النتيجة." : "Enter a salary to see the result."}
        >
          {amount > 0 && (
            <>
              <ResultRow label={isAr ? "الراتب الإجمالي" : "Gross salary"} value={money(s.gross)} />
              <ResultRow label={isAr ? "التأمينات، حصة الموظف" : "Insurance, employee share"} value={money(s.insurance)} />
              <ResultRow label={isAr ? "ضريبة الدخل" : "Income tax"} value={money(s.tax)} />
              <ResultRow label={isAr ? "صندوق الشهداء" : "Martyrs' Fund"} value={money(s.martyrs)} />
              <ResultRow label={isAr ? "الراتب الصافي" : "Net salary"} value={money(s.net)} strong />
              <ResultRow label={isAr ? "التأمينات، حصة الشركة" : "Insurance, company share"} value={money(s.employerInsurance)} />
              <ResultRow label={isAr ? "تكلفة الموظف على الشركة شهريًا" : "Company cost per employee, monthly"} value={money(s.employerCost)} strong />
              {people > 1 && (
                <>
                  <ResultRow label={isAr ? `تكلفة ${n(people)} موظفًا شهريًا` : `Company cost for ${n(people)}, monthly`} value={money(s.employerCost * people)} />
                  <ResultRow label={isAr ? `تكلفة ${n(people)} موظفًا سنويًا` : `Company cost for ${n(people)}, yearly`} value={money(s.employerCost * people * 12)} />
                </>
              )}
            </>
          )}
        </ResultPanel>
      }
    >
      {people > 1 && (
        <section className="py-6 md:py-8">
          <div className="container mx-auto max-w-6xl px-6 md:px-10">
            <div className="flex flex-col gap-6 rounded-3xl bg-surface p-6 md:flex-row md:items-center md:justify-between md:p-10">
              <div className="max-w-2xl">
                <h2 className="font-serif text-2xl font-bold text-balance text-primary md:text-3xl">{isAr ? "أين سيعمل هذا الفريق؟" : "Where will this team work?"}</h2>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground md:text-lg">
                  {isAr ? `يحتاج فريق من ${n(people)} شخصًا إلى مكتب بين ${n(space)} و${n(spaceTo)} م². احسب المساحة والإيجار حسب المنطقة.` : `A team of ${n(people)} needs an office of about ${n(space)} to ${n(spaceTo)} m². Work out the size and the rent in each area.`}
                </p>
              </div>
              <Link href={`${L("/tools/office-space-calculator")}?team=${people}`} className="inline-flex h-13 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-7 font-semibold text-white hover:bg-primary/90">
                {isAr ? "احسب المساحة" : "Work out the space"} <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
              </Link>
            </div>
          </div>
        </section>
      )}

      <ToolSection title={isAr ? "شرائح ضريبة الدخل" : "Income tax bands"}>
        <p>{isAr ? "تُطبق على الدخل السنوي بعد خصم التأمينات والإعفاء الشخصي البالغ 20,000 ج.م." : "These apply to the year's income after insurance and the EGP 20,000 personal exemption."}</p>
        <ToolTable
          head={isAr ? ["الدخل السنوي (ج.م)", "النسبة"] : ["Income in the year (EGP)", "Rate"]}
          rows={[
            [isAr ? "حتى 40,000" : "Up to 40,000", "0%"],
            ["40,000 – 55,000", "10%"],
            ["55,000 – 70,000", "15%"],
            ["70,000 – 200,000", "20%"],
            ["200,000 – 400,000", "22.5%"],
            ["400,000 – 1,200,000", "25%"],
            [isAr ? "أكثر من 1,200,000" : "Over 1,200,000", "27.5%"],
          ]}
        />
        <p>{isAr ? "عندما يتجاوز الدخل 600,000 ج.م سنويًا، يتوقف تطبيق شريحة 0%، ثم الشرائح التالية عند 700,000 و800,000 و900,000 و1,200,000. وتراعي الحاسبة ذلك." : "Once income passes EGP 600,000 a year, the 0% band no longer applies. The next bands drop away at 700,000, 800,000, 900,000 and 1,200,000. The calculator takes this into account."}</p>
      </ToolSection>
      <ToolSection title={isAr ? "التأمينات الاجتماعية في 2026 و2027" : "Social insurance in 2026 and 2027"}>
        <ToolTable
          head={["", "2026", "2027"]}
          rows={[
            [isAr ? "حصة الموظف" : "Employee share", pct(INSURANCE[2026].employee), pct(INSURANCE[2027].employee)],
            [isAr ? "حصة الشركة" : "Company share", pct(INSURANCE[2026].employer), pct(INSURANCE[2027].employer)],
            [isAr ? "أدنى أجر شهري" : "Lowest monthly wage", money(INSURANCE[2026].min), money(INSURANCE[2027].min)],
            [isAr ? "أقصى أجر شهري" : "Highest monthly wage", money(INSURANCE[2026].max), money(INSURANCE[2027].max)],
          ]}
        />
        <p>
          {isAr
            ? `لا تُحسب التأمينات على ما يزيد على الحد الأقصى، فأعلى خصم على الموظف في ${year} هو ${money(cur.max * cur.employee)} شهريًا. وتفترض الحاسبة أن الراتب الإجمالي كله أجر تأميني، وأن الموظف مؤمن عليه وليس له إعفاءات أخرى.`
            : `Nothing is charged above the highest wage, so the most an employee pays in ${year} is ${money(cur.max * cur.employee)} a month. The calculator assumes the whole gross salary counts for insurance, and that the employee is insured and has no other exemptions.`}
        </p>
      </ToolSection>

      <ToolLead
        toolId="tool_salary"
        title={isAr ? "تبحث عن مكتب لفريقك؟" : "Need an office for your team?"}
        text={isAr ? "أخبرنا كيف نتواصل معك، وسيرسل إليك أحد مستشارينا خيارات تناسب حجم الفريق. لا يُرسل إلينا أي راتب أدخلته." : "Tell us how to reach you and an advisor will send options that suit your team. None of the salaries you entered are sent to us."}
        cta={isAr ? "أرسل لي الخيارات" : "Send me options"}
        summary={`Salary calculator\nTeam: ${people}\nOffice needed: about ${n(space)} to ${n(spaceTo)} m²`}
        whatsappText={isAr ? `مرحبًا PLACES، أبحث عن مكتب لفريق من ${n(people)} شخصًا.` : `Hello PLACES, I'm looking for an office for a team of ${n(people)}.`}
      />
    </ToolPage>
  );
}
