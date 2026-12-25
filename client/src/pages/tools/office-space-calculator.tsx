import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ChoiceField, NumberField, ResultPanel, ResultRow } from "@/components/tools/ToolFields";
import { ToolLead } from "@/components/tools/ToolLead";
import { ToolPage, ToolSection, ToolTable, teamBand, useToolTracking } from "@/components/tools/ToolPage";
import { ListingCard } from "@/components/listings/ListingCard";
import { ListingCardAr } from "@/components/listings/ListingCardAr";
import { supabase, type Listing } from "@/lib/supabase";
import { hubRows } from "@/lib/landing-pages";
import { areaAr } from "@/lib/listing-text-ar";
import { useLang } from "@/lib/ui-text";
import { AREA_SLUGS, FIT_OUT, RENT_RANGES, SERVICE_CHARGE, SQM_PER_PERSON, officeBudget, officeSize, parseAmount, type AreaSlug, type Layout, type Range } from "@/lib/tool-calc";

// Same fields and cache key as the /rent hub, so the offices are shared with it.
const CARD_FIELDS =
  "id,title,transaction_type,property_type,subtype,developer,project,location,location_area,price,currency,area_sqm,furnishing,images,rental_status,rental_end,updated_at,price_per_meter,maintenance_fees,maintenance_status,floor,parking,delivery_date";

const n = (x: number) => x.toLocaleString("en-US");

export default function OfficeSpaceCalculatorPage() {
  const { isAr, href: L } = useLang();
  const [team, setTeam] = useState(20);
  const [later, setLater] = useState(0);
  const [layout, setLayout] = useState<Layout>("open");
  const [days, setDays] = useState(5);
  const [area, setArea] = useState<AreaSlug>("new-cairo");
  const [finish, setFinish] = useState<"ready" | "shell">("ready");

  // "?team=20" from the salary calculator's link.
  useEffect(() => {
    const from = parseAmount(new URLSearchParams(window.location.search).get("team") ?? "");
    if (from > 0 && from <= 5000) setTeam(from);
  }, []);

  const people = Math.min(5000, Math.max(team, later));
  const sqm = people ? officeSize(people, layout, days) : 0;
  const now = team ? officeSize(Math.min(5000, team), layout, days) : 0;
  const b = officeBudget(sqm, area);
  const { touched, touch } = useToolTracking("tool_office_space", { team_band: teamBand(people), layout, days_in_office: days, area, finish });
  const on = <T,>(set: (v: T) => void) => (v: T) => { touch(); set(v); };

  const money = (r: Range) => (isAr ? `${n(r.low)} – ${n(r.high)} ج.م` : `EGP ${n(r.low)} – ${n(r.high)}`);
  const m2 = (x: number) => (isAr ? `${n(x)} م²` : `${n(x)} m²`);
  const areaName = (s: AreaSlug) => (isAr ? areaAr(s) : RENT_RANGES[s].name);

  // Offices load only once someone uses the tool.
  const { data: all = [] } = useQuery<Listing[]>({
    queryKey: ["deal-hub-inventory"],
    enabled: touched,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.from<Listing>("listings").select(CARD_FIELDS).eq("is_test", false).eq("property_type", "admin").order("updated_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
  const offices = useMemo(
    () =>
      sqm
        ? hubRows(all, "rent")
            .filter((l) => l.location === RENT_RANGES[area].name && Number(l.area_sqm) >= sqm * 0.8 && Number(l.area_sqm) <= sqm * 1.25)
            .sort((x, y) => Math.abs(Number(x.area_sqm) - sqm) - Math.abs(Number(y.area_sqm) - sqm))
            .slice(0, 3)
        : [],
    [all, area, sqm],
  );

  const layoutLabel: Record<Layout, string> = isAr
    ? { open: "مكتب مفتوح", mixed: "مفتوح مع بعض المكاتب الخاصة", private: "مكاتب خاصة في الغالب" }
    : { open: "Open plan", mixed: "Open plan with some private offices", private: "Mostly private offices" };

  return (
    <ToolPage
      slug="office-space-calculator"
      inputs={
        <>
          <div className="grid gap-6 sm:grid-cols-2">
            <NumberField label={isAr ? "عدد الفريق الآن" : "People now"} value={team} onChange={on(setTeam)} />
            <NumberField label={isAr ? "العدد بعد عامين" : "People in two years"} hint={isAr ? "اختياري" : "Optional"} value={later} onChange={on(setLater)} />
          </div>
          <ChoiceField label={isAr ? "شكل المكتب" : "Layout"} value={layout} onChange={on(setLayout)} options={(["open", "mixed", "private"] as const).map((v) => ({ value: v, label: layoutLabel[v] }))} />
          <ChoiceField
            label={isAr ? "أيام الحضور في الأسبوع" : "Days in the office each week"}
            value={days}
            onChange={on(setDays)}
            options={[
              { value: 5, label: isAr ? "كل الأيام" : "Every day" },
              { value: 4, label: isAr ? "3 أو 4 أيام" : "3 or 4 days" },
              { value: 2, label: isAr ? "يومان أو أقل" : "2 days or fewer" },
            ]}
          />
          <ChoiceField label={isAr ? "المنطقة" : "Area"} value={area} onChange={on(setArea)} options={AREA_SLUGS.map((s) => ({ value: s, label: areaName(s) }))} />
          <ChoiceField
            label={isAr ? "حالة المكتب" : "Condition"}
            value={finish}
            onChange={on(setFinish)}
            hint={isAr ? "نطاق الإيجار للمكاتب نصف التشطيب أو ذات التشطيب البسيط. تزيد تكلفة المكاتب المفروشة على ذلك." : "The rent range is for core and shell or lightly finished offices. Furnished offices cost more."}
            options={[
              { value: "ready", label: isAr ? "جاهز للعمل" : "Ready to use" },
              { value: "shell", label: isAr ? "يحتاج إلى تشطيب" : "Needs fitting out" },
            ]}
          />
        </>
      }
      result={
        <ResultPanel
          label={isAr ? "المساحة التي تبحث عنها" : "Size to look for"}
          value={sqm ? m2(sqm) : "—"}
          note={
            !sqm
              ? isAr ? "أدخل عدد الفريق لترى المساحة." : "Enter your team size to see the result."
              : later > team && now !== sqm
                ? isAr ? `تكفي ${n(people)} شخصًا بعد عامين. فريقك الحالي يحتاج إلى نحو ${m2(now)}.` : `Enough for ${n(people)} people in two years. Your team today needs about ${m2(now)}.`
                : isAr ? "تشمل غرف الاجتماعات والاستقبال والمطبخ والممرات." : "Includes meeting rooms, reception, kitchen and corridors."
          }
        >
          {sqm > 0 && (
            <>
              <ResultRow label={isAr ? `الإيجار الشهري في ${areaName(area)}` : `Monthly rent in ${areaName(area)}`} value={money(b.rent)} />
              <ResultRow label={isAr ? "رسوم الخدمات شهريًا" : "Monthly service charge"} value={money(b.service)} />
              <ResultRow strong label={isAr ? "الإجمالي الشهري" : "Total per month"} value={money(b.monthly)} />
              <ResultRow label={isAr ? "الإجمالي السنوي" : "Total per year"} value={money(b.yearly)} />
              {finish === "shell" && <ResultRow label={isAr ? "التشطيب، مرة واحدة" : "Fit-out, paid once"} value={money(b.fitOut)} />}
            </>
          )}
        </ResultPanel>
      }
    >
      {offices.length > 0 && (
        <section className="py-10 md:py-12">
          <div className="container mx-auto max-w-6xl px-6 md:px-10">
            <h2 className="mb-6 font-serif text-2xl font-bold text-balance text-primary md:text-3xl">{isAr ? `مكاتب قريبة من هذه المساحة في ${areaName(area)}` : `Offices close to this size in ${areaName(area)}`}</h2>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {offices.map((l) => (isAr ? <ListingCardAr key={l.id} listing={l} /> : <ListingCard key={l.id} listing={l} />))}
            </div>
          </div>
        </section>
      )}

      <ToolLead
        toolId="tool_office_space"
        title={isAr ? "أرسل لي المكاتب المناسبة" : "Send me offices that fit"}
        text={isAr ? "يراجع أحد مستشارينا المساحة والميزانية، ثم يرسل إليك خيارات متاحة بأسعارها الحالية. الخدمة مجانية للمستأجرين." : "An advisor checks the size and budget, then sends you available options with current prices. Free for tenants."}
        cta={isAr ? "أرسل لي الخيارات" : "Send me options"}
        locations={[area]}
        summary={`Office space calculator\nTeam: ${team}${later ? `, ${later} in two years` : ""}\nLayout: ${layout}, ${days} days a week\nSize: ${sqm} m²\nArea: ${RENT_RANGES[area].name}\nCondition: ${finish === "shell" ? "needs fitting out" : "ready to use"}\nEstimated monthly total: EGP ${n(b.monthly.low)} to ${n(b.monthly.high)}`}
        whatsappText={isAr ? `مرحبًا PLACES، أبحث عن مكتب بمساحة ${m2(sqm)} تقريبًا في ${areaName(area)} لفريق من ${n(people)} شخصًا.` : `Hello PLACES, I'm looking for an office of about ${m2(sqm)} in ${areaName(area)} for ${n(people)} people.`}
      />

      <ToolSection title={isAr ? "كيف نحسب المساحة" : "How the size is worked out"}>
        {isAr ? (
          <>
            <p>نضرب عدد الفريق في المساحة المطلوبة للشخص، وهي {SQM_PER_PERSON.open} م² في المكتب المفتوح، و{SQM_PER_PERSON.mixed} م² مع بعض المكاتب الخاصة، و{SQM_PER_PERSON.private} م² عندما تكون أغلبها خاصة. ثم نخفض الناتج بنسبة 15% أو 30% إذا كان الفريق يعمل من المنزل جزءًا من الأسبوع ويتشارك المكاتب.</p>
            <p>مثال: 20 شخصًا في مكتب مفتوح × 9 م² = 180 م². راجع <Link href={L("/guides/office-size-guide")}>دليل مساحات المكاتب</Link> لحساب كل غرفة على حدة.</p>
          </>
        ) : (
          <>
            <p>We multiply your team by the space each person needs. That is {SQM_PER_PERSON.open} m² in an open plan office, {SQM_PER_PERSON.mixed} m² with some private offices and {SQM_PER_PERSON.private} m² when most are private. If people work from home part of the week and share desks, we take off 15% or 30%.</p>
            <p>For example, 20 people in an open plan office × 9 m² = 180 m². To size each room yourself, see the <Link href={L("/guides/office-size-guide")}>office size guide</Link>.</p>
          </>
        )}
      </ToolSection>
      <ToolSection title={isAr ? "الإيجارات المستخدمة لكل منطقة" : "Rents used for each area"}>
        <ToolTable
          head={isAr ? ["المنطقة", "ج.م للمتر شهريًا"] : ["Area", "EGP per m² a month"]}
          rows={AREA_SLUGS.map((s) => [areaName(s), `${n(RENT_RANGES[s].low)} – ${n(RENT_RANGES[s].high)}`])}
        />
        {isAr ? (
          <p>هذه إيجارات مطلوبة في 2026 من <Link href={L("/guides/office-rental-prices-cairo-2026")}>دليل أسعار إيجار المكاتب</Link>. ونضيف رسوم خدمات بين {SERVICE_CHARGE.low} و{SERVICE_CHARGE.high} ج.م للمتر شهريًا، وتشطيبًا بين {n(FIT_OUT.low)} و{n(FIT_OUT.high)} ج.م للمتر إذا كان المكتب يحتاج إليه. التفاصيل في <Link href={L("/guides/office-fit-out-costs-cairo")}>دليل تكاليف التشطيب</Link>.</p>
        ) : (
          <p>These are 2026 asking rents from our <Link href={L("/guides/office-rental-prices-cairo-2026")}>rental price guide</Link>. We add a service charge of EGP {SERVICE_CHARGE.low} to {SERVICE_CHARGE.high} per m² a month, and a fit-out of EGP {n(FIT_OUT.low)} to {n(FIT_OUT.high)} per m² if the office needs it. The <Link href={L("/guides/office-fit-out-costs-cairo")}>fit-out cost guide</Link> has the detail.</p>
        )}
      </ToolSection>
    </ToolPage>
  );
}
