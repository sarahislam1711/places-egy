import { Link } from "wouter";
import { useLang } from "@/lib/ui-text";
import { ArrowRight } from "lucide-react";

// Well-known client logos (static files, so they're in the crawler HTML with
// the company name as alt text). Checked visually 2026-11-25.
const CLIENT_LOGOS: { name: string; src: string }[] = [
  { name: "Bosch", src: "/images/clients/bosch.png" },
  { name: "Henkel", src: "/images/clients/henkel.png" },
  { name: "Bupa", src: "/images/clients/bupa.png" },
  { name: "OPPO", src: "/images/clients/oppo.png" },
  { name: "AXA", src: "/images/clients/axa.png" },
  { name: "Crédit Agricole", src: "/images/clients/credit-agricole.png" },
  { name: "talabat", src: "/images/clients/talabat.png" },
  { name: "Informa", src: "/images/clients/informa.png" },
  { name: "Knauf", src: "/images/clients/knauf.png" },
  { name: "IWG", src: "/images/clients/iwg.png" },
  { name: "ACWA Power", src: "/images/clients/acwa-power.png" },
  { name: "TMF Group", src: "/images/clients/tmf-group.png" },
];

/** "Companies we've placed": a grid of client logos with a link to the full list. */
/** tone "white": a white box for cream pages (/rent, /contact, homepage). */
export function ClientLogoStrip({ title, tone = "cream", className = "" }: { title?: string; tone?: "cream" | "white"; className?: string }) {
  const { isAr, href } = useLang();
  return (
    <div className={`rounded-2xl ${tone === "white" ? "bg-white" : "bg-background"} p-7 md:p-9 ${className}`}>
      <h2 className="text-3xl md:text-[2.75rem] font-serif font-bold leading-[1.1] tracking-[-0.02em] text-balance text-primary mb-8 md:mb-10">{title ?? (isAr ? "شركات ساعدناها في إيجاد مكاتبها" : "Companies we've placed")}</h2>
      <ul className="grid grid-cols-3 lg:grid-cols-6 gap-2 md:gap-3">
        {CLIENT_LOGOS.map((c) => (
          <li key={c.name} className="flex h-16 md:h-24 items-center justify-center px-1.5 md:px-3">
            <img
              src={c.src}
              alt={c.name}
              width={250}
              height={100}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-contain"
            />
          </li>
        ))}
      </ul>
      <Link
        href={href("/why-places")}
        aria-label={isAr ? "كل عملائنا" : "See all clients"}
        className="group mt-5 inline-flex items-center text-sm text-accent font-semibold hover:underline"
      >
        {isAr ? "عرض الكل" : "See all"} <ArrowRight className="ms-1 w-3.5 h-3.5 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
      </Link>
    </div>
  );
}

