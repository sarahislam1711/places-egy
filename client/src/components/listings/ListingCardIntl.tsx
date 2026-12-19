import { Link } from "wouter";
import { ArrowUpRight, Building2, MapPin, Maximize } from "lucide-react";
import { type Listing } from "@/lib/supabase";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { FavoriteButton } from "@/components/FavoriteButton";
import { listingUrl } from "@/lib/listings";
import { DEVELOPER_OPTIONS, getEnumLabel } from "@/lib/enums";
import { supabaseImage, supabaseImageOnError } from "@/lib/image-url";
import { trackEvent, listingEventParams } from "@/lib/analytics";
import {
  INTL,
  currencyIntl,
  furnishingIntl,
  listingTitleIntl,
  num,
  placeName,
  rentedLabelIntl,
  subtypeIntl,
  txLabelIntl,
  type IntlLang,
} from "@/lib/intl";
import { useTranslatedListingIds } from "@/lib/listing-translations";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1000";

/**
 * The standard listing card for Chinese and Turkish pages (14 Dec), same look
 * as ListingCardAr. Listings have no Chinese or Turkish text yet, so the title
 * is built from the listing's facts and the card links to the English listing
 * page. Project and developer names stay as written (Latin). The button says
 * the details are in English (user, 14 Dec: not misleading).
 * 19 Dec: once a listing has its Chinese/Turkish text (listing_translations),
 * the card links to /zh or /tr listing page (noindex) and drops "(English)".
 */
export function ListingCardIntl({ listing, lang, titleTag = "h3" }: { listing: Listing; lang: IntlLang; titleTag?: "h3" | "p" }) {
  const Title = titleTag;
  const L = INTL[lang].listing;
  const image = listing.images?.[0] ?? FALLBACK_IMAGE;
  const title = listingTitleIntl(lang, listing);
  const translated = useTranslatedListingIds(lang).has(listing.id);
  const href = translated ? `/${lang}${listingUrl(listing)}` : listingUrl(listing);
  const hrefLang = translated ? undefined : "en";
  const tx = (listing.transaction_type ?? "").toLowerCase();
  const rent = tx === "rent";
  // Some listings have the area typed in as the project ("new cairo"): skip it.
  const rawProject = listing.project?.trim() ?? "";
  const norm = (v: string) => v.toLowerCase().replace(/[-_\s]+/g, " ").trim();
  const project = rawProject && norm(rawProject) !== norm(listing.location ?? "") && placeName(lang, rawProject) === rawProject ? rawProject : "";
  const size = listing.area_sqm ? `${num(lang, listing.area_sqm)} ${L.sqm}` : "";
  const open = () => trackEvent("view_full_details_click", { ...listingEventParams(listing), lang });

  return (
    <Card className="group overflow-hidden border-border/50 transition duration-300 bg-[#FDFBF8]">
      <div className="relative aspect-[16/10] overflow-hidden">
        <img
          src={supabaseImage(image, "card")}
          onError={supabaseImageOnError(image)}
          alt={title}
          loading="lazy"
          decoding="async"
          className="object-cover w-full h-full transition duration-500"
        />
        <FavoriteButton listingId={listing.id} overlay />
        <div className="absolute top-4 start-4 flex flex-wrap items-start gap-1.5 max-w-[85%]">
          <Badge
            className={`${tx ==="sale" ? "bg-emerald-700" : rent ? "bg-accent text-accent-foreground" : "bg-blue-600"} text-[11px] font-bold shadow-sm border-0`}
          >
            {txLabelIntl(lang, tx)}
          </Badge>
          {listing.rental_status === "rented" && (
            <Badge className="bg-slate-800/90 text-white text-[11px] font-semibold shadow-sm border-0">{rentedLabelIntl(lang, listing)}</Badge>
          )}
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-linear-to-t from-black/60 to-transparent opacity-60 pointer-events-none" />
      </div>

      <CardHeader className="p-4 pb-1.5">
        <div className="flex justify-between items-start gap-2 mb-2">
          {listing.developer ? (
            <div className="text-xs font-semibold text-accent tracking-wide">{getEnumLabel(DEVELOPER_OPTIONS, listing.developer)}</div>
          ) : (
            <span />
          )}
          {subtypeIntl(lang, listing.subtype) && (
            <span className="text-[11px] font-bold text-primary/60 bg-primary/5 border border-primary/10 px-2.5 py-1 rounded-full whitespace-nowrap shrink-0">
              {subtypeIntl(lang, listing.subtype)}
            </span>
          )}
        </div>
        <Title className="font-serif text-base font-semibold leading-snug line-clamp-2">
          <Link href={href} hrefLang={hrefLang} onClick={open} className="hover:text-accent transition-colors">
            {title}
          </Link>
        </Title>
        <div className="flex items-center gap-1.5 text-muted-foreground text-sm mt-0.5">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="shrink-0">{placeName(lang, listing.location)}</span>
            {project && (
              <>
                <span aria-hidden className="shrink-0 text-muted-foreground/60">·</span>
                <span className="truncate" lang="en">{project}</span>
              </>
            )}
          </span>
        </div>
      </CardHeader>

      <CardContent className="p-4 pt-1 pb-2">
        <div className="grid grid-cols-2 gap-4 py-2">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] text-muted-foreground font-medium">{L.sizeLabel}</span>
            <div className="flex items-center gap-1.5 font-medium text-foreground">
              <Maximize className="w-3.5 h-3.5 text-accent" />
              {size || "—"}
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[11px] text-muted-foreground font-medium">{L.finishLabel}</span>
            <div className="flex items-center gap-1.5 font-medium text-foreground">
              <Building2 className="w-3.5 h-3.5 text-accent" />
              <span className="truncate">{furnishingIntl(lang, listing.furnishing) || "—"}</span>
            </div>
          </div>
        </div>
        <div className="mt-2">
          <span className="text-[11px] text-muted-foreground font-medium">{L.priceLabel}</span>
          {listing.price != null && Number(listing.price) > 0 ? (
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold text-primary font-serif">{num(lang, Number(listing.price))}</span>
              <span className="text-xs text-muted-foreground">{currencyIntl(lang, listing.currency)}</span>
              {rent && <span className="text-xs text-muted-foreground">{L.perMonth}</span>}
            </div>
          ) : (
            <div className="text-base font-semibold text-primary">{L.priceOnRequest}</div>
          )}
        </div>
      </CardContent>

      <CardFooter className="px-4 pb-3 pt-0">
        <Link
          href={href}
          hrefLang={hrefLang}
          onClick={open}
          className="flex-1 inline-flex items-center justify-center h-9 rounded-md bg-secondary hover:bg-primary hover:text-white text-secondary-foreground text-sm font-medium transition-colors"
        >
          {translated ? L.detailsLocal : L.details} <ArrowUpRight className="ms-2 w-4 h-4" />
        </Link>
      </CardFooter>
    </Card>
  );
}
