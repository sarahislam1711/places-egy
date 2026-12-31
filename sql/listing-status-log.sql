-- History of Available / Rented changes (31 Dec 2026). Safe to run twice.
-- Saves work without it; the changes are just not recorded until it exists.
-- Undo: DROP TABLE listing_status_log;
CREATE TABLE IF NOT EXISTS public.listing_status_log (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  changed_at timestamptz NOT NULL DEFAULT now(),
  listing_id bigint NOT NULL,
  from_status text,
  to_status text NOT NULL,
  -- The dashboard computer that saved it (the team shares one password).
  ip text,
  user_agent text
);
CREATE INDEX IF NOT EXISTS listing_status_log_listing_idx ON public.listing_status_log (listing_id, changed_at DESC);

-- Only the server (service role) reads or writes it.
ALTER TABLE public.listing_status_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.listing_status_log FROM anon, authenticated;
