// Chinese and Turkish listing text (19 Dec): listing_translations, read-only
// for the website. Cards and similar-unit tiles link to the /zh or /tr listing
// page only when that listing has its text; otherwise to the English page.

import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { IntlLang } from "@/lib/intl";

export type ListingTranslation = { listing_id: number; lang: IntlLang; title: string; description: string };

/** Ids of every listing with text in this language (one cached query per language). */
export function useTranslatedListingIds(lang: IntlLang | null): Set<number> {
  const { data } = useQuery<Set<number>>({
    queryKey: ["listing-translation-ids", lang],
    enabled: !!lang,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const ids = new Set<number>();
      // pgrest pages past Supabase's 1,000-row cap by itself.
      const { data, error } = await supabase
        .from<{ listing_id: number }>("listing_translations")
        .select("listing_id")
        .eq("lang", lang!)
        .order("listing_id");
      if (error) throw error;
      for (const r of data ?? []) ids.add(r.listing_id);
      return ids;
    },
  });
  return data ?? EMPTY;
}
const EMPTY = new Set<number>();

/** The translation the server put in the page (only for this listing and language). */
function initialTranslation(id: number, lang: IntlLang | null): ListingTranslation | undefined {
  if (typeof document === "undefined" || !lang) return undefined;
  try {
    const raw = document.getElementById("initial-translation")?.textContent;
    const data = raw ? (JSON.parse(raw) as ListingTranslation) : undefined;
    return data?.listing_id === id && data.lang === lang ? data : undefined;
  } catch {
    return undefined;
  }
}

/** One listing's text in this language, or null when it has none. */
export function useListingTranslation(id: number, lang: IntlLang | null): ListingTranslation | null {
  const { data } = useQuery<ListingTranslation | null>({
    queryKey: ["listing-translation", id, lang],
    enabled: !!lang,
    initialData: () => initialTranslation(id, lang),
    initialDataUpdatedAt: 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from<ListingTranslation>("listing_translations")
        .select("listing_id,lang,title,description")
        .eq("listing_id", id)
        .eq("lang", lang!)
        .maybeSingle();
      if (error) throw error;
      return data ?? null;
    },
  });
  return data ?? null;
}
