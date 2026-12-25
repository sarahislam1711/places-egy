-- Chinese and Turkish text for listings (19 Dec 2026).
--
-- One row per listing and language: the machine translation of the English
-- title and description. The listing pages /zh/listings/{id}-{slug} and
-- /tr/listings/{id}-{slug} read it; those pages are noindex (visitors see
-- them, search engines don't list them).
--
-- source = 'auto' is the machine translation; 'edited' means the team
-- corrected it, and the automatic translation must never overwrite it.
--
-- Run once in the Supabase SQL editor. Safe to re-run (IF NOT EXISTS).

CREATE TABLE IF NOT EXISTS public.listing_translations (
  listing_id  BIGINT      NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  lang        TEXT        NOT NULL CHECK (lang IN ('zh', 'tr')),
  title       TEXT        NOT NULL,
  description TEXT        NOT NULL DEFAULT '',
  source      TEXT        NOT NULL DEFAULT 'auto' CHECK (source IN ('auto', 'edited')),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (listing_id, lang)
);

-- Locked down first: nobody but the server (service role) can do anything.
ALTER TABLE public.listing_translations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.listing_translations FROM anon, authenticated;

-- Then reading only, for the website itself: it is the same public text the
-- listing page shows. No insert, update or delete for anyone but the server.
GRANT SELECT ON public.listing_translations TO anon, authenticated;
DROP POLICY IF EXISTS "listing_translations public read" ON public.listing_translations;
CREATE POLICY "listing_translations public read"
  ON public.listing_translations FOR SELECT
  TO anon, authenticated
  USING (true);
