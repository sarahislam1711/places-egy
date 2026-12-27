// Shape of a row in the Supabase `leads` table. Mirrors server/lead-schema.ts
// plus the DB-managed columns (id, created_at, status). Keep in sync when
// either side changes.
export type LeadStatus = "new" | "contacted" | "qualified" | "won" | "lost";

export interface Lead {
  id: number;
  created_at: string;
  status: LeadStatus;
  name: string;
  email: string;
  phone: string | null;
  message: string | null;
  locations: string[] | null;
  lead_source: string;
  magnet: string | null;
  listing_id: number | null;
  page_url: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_term: string | null;
  utm_content: string | null;
  notes: string | null;
  /** Which button opened the form (code; see lead-labels.ts). */
  form_button?: string | null;
}

/** One WhatsApp or phone click on the site (no name or number). */
export interface ContactClick {
  id: number;
  created_at: string;
  kind: "whatsapp" | "call";
  button: string;
  page_url: string;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
}

// The 6 canonical Cairo districts PLACES serves. Slugs match the location
// route slugs so a lead's "New Cairo" interest links back to /locations/new-cairo.
export const LOCATION_CHOICES = [
  { slug: "new-cairo", label: "New Cairo" },
  { slug: "sheikh-zayed", label: "Sheikh Zayed" },
  { slug: "6th-october", label: "6th October" },
  { slug: "downtown-cairo", label: "Downtown Cairo" },
  { slug: "sheraton", label: "Sheraton" },
  { slug: "maadi", label: "Maadi" },
] as const;

export type LocationSlug = (typeof LOCATION_CHOICES)[number]["slug"];

// Payload that the public POST /api/leads accepts. Everything except name +
// email is optional. Wrapper components fill in `lead_source` (and `magnet`
// / `listing_id` when applicable) — visitors only fill the visible fields.
export type LeadSubmitInput = {
  name: string;
  email: string;
  phone: string;
  locations: LocationSlug[];
  message?: string;
  lead_source: string;
  magnet?: string;
  listing_id?: number;
  page_url?: string;
  preferred_language?: "en" | "ar";
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  form_button?: string;
  website?: string; // honeypot
};

export async function submitLead(input: LeadSubmitInput): Promise<{ id: number }> {
  const res = await fetch("/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(body.message ?? "Submission failed");
  }
  return res.json();
}
