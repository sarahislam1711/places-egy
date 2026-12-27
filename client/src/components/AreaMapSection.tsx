import { useEffect, useRef, useState } from "react";
import { Check, MessageCircle, Phone } from "lucide-react";
import { SafeListingsMap, canDrawMaps } from "@/components/listings/SafeMap";
import { trackEvent } from "@/lib/analytics";
import type { Listing } from "@/lib/supabase";
import type { WhyCard } from "@/lib/location-content";

import { ADVISOR_PHONE_SHOWN as PHONE_SHOWN, ADVISOR_PHONE_TEL as PHONE_TEL } from "@/lib/area-why";
const WHATSAPP_HREF = "https://wa.me/201063618217";

// Rent / buy / income pages (20 Dec, competitor plan "what portals don't
// have"): why companies (or investors) pick the area, the units on a map,
// and an advisor's phone number. Left: the reasons and the advisor; right:
// the map. On phones the map comes after the advisor. If the map can't draw,
// the text column simply takes the full width.
// The reasons come from the area guides (location-content*.ts), so the page
// says nothing the area guide doesn't. Crawlers get the same text from the
// server render (render.ts, whyHtml).
export function AreaMapSection({
  heading,
  lead,
  why,
  listings,
  isAr,
  source,
  advisorTitle,
}: {
  heading: string;
  lead?: string;
  why?: WhyCard;
  listings: Listing[];
  isAr: boolean;
  /** GA4 cta source, e.g. "area_page_rent". */
  source: string;
  advisorTitle: string;
}) {
  const [mapGone, setMapGone] = useState(() => typeof window !== "undefined" && !canDrawMaps());
  const showMap = !mapGone && listings.length > 0;
  // The map sits far down the page: download and start it only when the
  // visitor scrolls near it (saves the map code and tiles on phones, and the
  // map's 10-second load timeout no longer runs out on a map nobody sees).
  const frameRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = frameRef.current;
    if (!el || near) return;
    if (typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setNear(true);
        io.disconnect();
      }
    }, { rootMargin: "400px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near, showMap]);
  return (
    <section className="py-12 md:py-16">
      <div className="container mx-auto px-6 md:px-10 max-w-6xl">
        <div className={`grid grid-cols-1 gap-8 lg:gap-12 ${showMap ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]" : ""}`}>
          {/* Desktop: both columns share one height. The map stretches to the
              text column (never shorter than 460px) and the advisor box sits at
              the bottom of the text column, so its lower edge meets the map's. */}
          <div className={showMap ? "flex flex-col" : "max-w-3xl"}>
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-primary text-balance">{heading}</h2>
            {why ? (
              <>
                <div className="mt-6 flex items-end gap-4">
                  <span className="font-serif text-5xl md:text-6xl font-bold leading-none tracking-[-0.03em] text-accent" dir="ltr">{why.stat}</span>
                  <span className="pb-1 text-base text-muted-foreground leading-snug">{why.statLabel}</span>
                </div>
                <p className="mt-5 text-lg font-semibold text-primary">{why.headline}</p>
                <ul className="mt-4 space-y-3">
                  {why.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-3 text-base md:text-lg text-muted-foreground leading-relaxed">
                      <span className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
                        <Check className="h-3 w-3" strokeWidth={3} aria-hidden />
                      </span>
                      <span dir="auto">{b}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : lead ? (
              <p className="mt-4 text-base md:text-lg text-muted-foreground leading-relaxed">{lead}</p>
            ) : null}

            {/* The advisor: a real phone number, not another form. */}
            <div className={showMap ? "mt-8 lg:mt-auto lg:pt-8" : "mt-8"}>
            <div className="rounded-2xl bg-surface p-5 md:p-6">
              <p className="font-semibold text-primary text-balance">{advisorTitle}</p>
              <div data-contact-from="map_section" className="mt-4 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
                <a
                  href={PHONE_TEL}
                  onClick={() => trackEvent("call_click", { source })}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 h-11 text-sm font-semibold text-white transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                >
                  <Phone className="h-4 w-4" aria-hidden />
                  <span dir="ltr">{PHONE_SHOWN}</span>
                </a>
                <a
                  href={WHATSAPP_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("whatsapp_click", { source })}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-whatsapp px-5 h-11 text-sm font-semibold text-primary transition-colors hover:bg-whatsapp-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden />
                  {isAr ? "واتساب" : "WhatsApp"}
                </a>
              </div>
            </div>
            </div>
          </div>

          {showMap && (
            <div ref={frameRef} className="relative overflow-hidden rounded-2xl lg:h-full lg:min-h-[460px]">
              {!near ? (
                <div className="h-[360px] sm:h-[420px] lg:h-full rounded-2xl bg-muted" aria-hidden />
              ) : (
              <SafeListingsMap
                listings={listings}
                embedded
                hideWhenEmpty
                cluster
                noCounts
                className="lg:h-full"
                heightClassName="h-[360px] sm:h-[420px] lg:h-full"
                onUnavailable={() => setMapGone(true)}
                placeholder={<div className="h-[360px] sm:h-[420px] lg:h-full rounded-2xl bg-muted animate-pulse" />}
              />
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
