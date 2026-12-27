-- Lead sources (27 Dec 2026). Run BEFORE the code goes live. Safe to run twice.
-- Undo: ALTER TABLE leads DROP COLUMN form_button; DROP TABLE contact_clicks;

-- Which button opened the form (a code; labels in client/src/lib/lead-labels.ts).
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS form_button text;

-- WhatsApp and phone clicks on the site. No name, number, IP or visitor id.
CREATE TABLE IF NOT EXISTS public.contact_clicks (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  kind text NOT NULL CHECK (kind IN ('whatsapp', 'call')),
  button text NOT NULL,
  page_url text NOT NULL,
  utm_source text,
  utm_medium text,
  utm_campaign text
);
CREATE INDEX IF NOT EXISTS contact_clicks_created_at_idx ON public.contact_clicks (created_at DESC);

-- Only the server (service role) reads or writes it.
ALTER TABLE public.contact_clicks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.contact_clicks FROM anon, authenticated;
