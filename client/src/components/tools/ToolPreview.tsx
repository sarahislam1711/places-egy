import type { ReactNode } from "react";
import type { ToolSlug } from "@/lib/tools";
import { buyOrRent } from "@/lib/tool-calc";
import { useLang } from "@/lib/ui-text";

// The small drawing on each hub card (25 Dec): what the tool gives back, drawn
// from a real example of its own maths. Decoration only, hidden from readers.

const INK = "#111111";
const RED = "#C52934";
const SOFT = "rgb(17 17 17 / 0.16)"; // shows on every card tint

type Props = { isAr: boolean };
/** Number first, unit after it, inside a left-to-right drawing. */
const rtl = (text: string) => `\u202B${text}\u202C`;

const Svg = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 280 96" className="h-24 w-full" fill="none" aria-hidden focusable="false">
    {children}
  </svg>
);
const Big = ({ children, x = 0, y = 62 }: { children: ReactNode; x?: number; y?: number }) => (
  <text x={x} y={y} fontSize="38" fontWeight="700" letterSpacing="-1.2" fill={INK} className="font-serif">{children}</text>
);

/** 20 desks and the size they need. */
function OfficeSpace({ isAr }: Props) {
  return (
    <Svg>
      {Array.from({ length: 20 }, (_, i) => (
        <rect key={i} x={(i % 5) * 22} y={12 + Math.floor(i / 5) * 19} width="16" height="12" rx="3" fill={INK} />
      ))}
      <path d="M124 48h22m-6-6 6 6-6 6" stroke={RED} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <Big x={160}>{isAr ? rtl("180 م²") : "180 m²"}</Big>
    </Svg>
  );
}

/** A 10% increase, year by year. */
function LeaseCost() {
  return (
    <Svg>
      {[0, 1, 2, 3, 4].map((i) => {
        const h = 38 * 1.18 ** i;
        return <rect key={i} x={i * 34} y={92 - h} width="24" height={h} rx="5" fill={i === 4 ? RED : i === 0 ? INK : SOFT} />;
      })}
      <Big x={184}>+10%</Big>
    </Svg>
  );
}

/** The budget split of the fit-out guide. */
function FitOut({ isAr }: Props) {
  const parts = [18, 17, 17, 12, 10, 10, 8, 8];
  let x = 0;
  return (
    <Svg>
      <text x={isAr ? 82 : 0} y="36" fontSize="30" fontWeight="700" letterSpacing="-0.8" fill={INK} className="font-serif">7,000</text>
      <text x={isAr ? 0 : 92} y="36" fontSize="15" fill="#444444">{isAr ? "ج.م للمتر" : "EGP per m²"}</text>
      {parts.map((p, i) => {
        const w = p * 2.8;
        const at = x;
        x += w;
        return <rect key={i} x={at} y="58" width={w - 4} height="26" rx="5" fill={[RED, INK, INK, SOFT, SOFT, SOFT, SOFT, SOFT][i]} />;
      })}
    </Svg>
  );
}

/** Loan and interest as a ring. */
function Mortgage({ isAr }: Props) {
  const c = 2 * Math.PI * 34;
  const share = 0.49; // interest in the 7-year, 22% example
  return (
    <Svg>
      <circle cx="46" cy="48" r="34" stroke={INK} strokeWidth="14" />
      <circle cx="46" cy="48" r="34" stroke={RED} strokeWidth="14" strokeDasharray={`${c * share} ${c}`} transform="rotate(-90 46 48)" />
      <Big x={108}>140,556</Big>
      <text x="109" y="84" fontSize="14" fill="#444444">{isAr ? "ج.م شهريًا" : "EGP a month"}</text>
    </Svg>
  );
}

/** Buying against renting over 15 years, from the calculator itself. */
function BuyOrRent({ isAr }: Props) {
  const rows = buyOrRent({ price: 24e6, rent: 225e3, downPct: 40, rate: 22, rentGrowth: 8, priceGrowth: 7, cashReturn: 15 }).rows.slice(0, 11);
  const x = (year: number) => 6 + (year - 1) * 26.6;
  const y = (v: number) => 64 - v / 1e6 * 5.2;
  return (
    <Svg>
      <path d="M0 64H280" stroke={SOFT} strokeWidth="2.5" strokeLinecap="round" />
      <path d={rows.map((r, i) => `${i ? "L" : "M"}${x(r.year)} ${y(r.ahead).toFixed(1)}`).join("")} stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x(7)} cy={y(rows[6].ahead)} r="8" fill={RED} />
      <text x={x(7)} y="90" fontSize="15" fontWeight="700" textAnchor="middle" fill={INK} className="font-serif">{isAr ? "السنة 7" : "Year 7"}</text>
    </Svg>
  );
}

/** Twelve months of rent, one of them empty. */
function RentalYield() {
  return (
    <Svg>
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={(i % 6) * 21} y={24 + Math.floor(i / 6) * 27} width="16" height="22" rx="4" fill={i === 11 ? "none" : INK} stroke={i === 11 ? SOFT : "none"} strokeWidth="2" />
      ))}
      <Big x={156}>7.6%</Big>
    </Svg>
  );
}

/** 2.5% of the price. */
function SaleTax() {
  return (
    <Svg>
      <Big y={42}>2.5%</Big>
      <rect x="0" y="62" width="280" height="22" rx="6" fill={SOFT} />
      <rect x="0" y="62" width="14" height="22" rx="6" fill={RED} />
    </Svg>
  );
}

/** Tax bands as steps. */
function Salary() {
  const bands = [0, 10, 15, 20, 22.5, 25, 27.5];
  return (
    <Svg>
      {bands.map((b, i) => (
        <rect key={b} x={i * 24} y={88 - (6 + b * 2.7)} width="19" height={6 + b * 2.7} rx="4" fill={i === 6 ? RED : i < 1 ? SOFT : INK} />
      ))}
      <Big x={178}>27.5%</Big>
    </Svg>
  );
}

/** One feddan in 24 qirat, one of them marked. */
function Area({ isAr }: Props) {
  return (
    <Svg>
      {Array.from({ length: 24 }, (_, i) => (
        <rect key={i} x={(i % 6) * 20} y={10 + Math.floor(i / 6) * 20} width="17" height="17" rx="3" fill={i === 8 ? RED : SOFT} />
      ))}
      <Big x={138}>{isAr ? rtl("175 م²") : "175 m²"}</Big>
    </Svg>
  );
}

const PREVIEW: Record<ToolSlug, (p: Props) => ReactNode> = {
  "office-space-calculator": OfficeSpace,
  "lease-cost-calculator": LeaseCost,
  "office-fit-out-cost-calculator": FitOut,
  "mortgage-calculator": Mortgage,
  "buy-or-rent-calculator": BuyOrRent,
  "rental-yield-calculator": RentalYield,
  "property-sale-tax-calculator": SaleTax,
  "salary-calculator": Salary,
  "feddan-qirat-converter": Area,
};

export function ToolPreview({ slug }: { slug: ToolSlug }) {
  const { isAr } = useLang();
  const Drawing = PREVIEW[slug];
  return <div dir="ltr"><Drawing isAr={isAr} /></div>;
}
