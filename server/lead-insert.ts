import { supabaseAdmin } from "./supabase";

/**
 * Saves a lead. If the `form_button` column isn't in the database yet
 * (sql/lead-sources.sql not run), the lead is saved without it: losing a label
 * is fine, losing an enquiry is not.
 */
export async function insertLead(lead: Record<string, unknown>) {
  const db = supabaseAdmin!; // every caller answers 503 first when it's missing
  const insert = (row: Record<string, unknown>) => db.from("leads").insert(row).select().single();
  const result = await insert(lead);
  if (result.error && "form_button" in lead && /form_button/.test(result.error.message)) {
    console.warn("[leads] form_button column missing: run sql/lead-sources.sql");
    const { form_button: _button, ...rest } = lead;
    return insert(rest);
  }
  return result;
}
