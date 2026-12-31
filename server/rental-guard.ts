// Guards the Available -> Rented switch on listings (31 Dec 2026).
//
// On 27 Dec 2026 a tool on a dashboard computer marked 122 offices Rented in
// 11 minutes, without a "Rented since" date, and nobody could say afterwards
// who asked for it. Rented offices drop out of the rent pages, so:
//   1. marking an office Rented needs its "Rented since" date (the dashboard
//      fills it in when someone clicks Rented);
//   2. at most RENTED_LIMIT offices can be marked Rented in 10 minutes, and
//      RENTED_DAY_LIMIT in 24 hours. The next one is refused and the team is emailed;
//   3. every change of status is written to listing_status_log.
// Setting an office back to Available is logged but never limited.
import { supabaseAdmin } from "./supabase";
import { sendAdminAlert } from "./alerts";

export const RENTED_LIMIT = 10;
export const RENTED_WINDOW_MS = 10 * 60_000;
export const RENTED_DAY_LIMIT = 30;
const DAY_MS = 24 * 60 * 60_000;

type Rental = { rental_status?: string | null; rental_start?: string | null };

/** True only when this save turns an office Rented; later edits of a rented office are free. */
export function becomesRented(before: Rental | null, after: Rental): boolean {
  return after.rental_status === "rented" && before?.rental_status !== "rented";
}

// Offices marked Rented in the last day. Kept in memory: a restart clears it.
const recent = new Map<number, number>();

export function resetRentalGuard(): void {
  recent.clear();
}

/** Null when the save may go ahead, else the message shown in the dashboard. */
export function rentedProblem(before: Rental | null, after: Rental, now = Date.now()): { message: string; bulk: boolean } | null {
  if (!becomesRented(before, after)) return null;
  if (!after.rental_start) {
    return { bulk: false, message: `Listing not saved. Fill in "Rented since" to mark this office Rented.` };
  }
  let window = 0;
  recent.forEach((at, id) => {
    if (now - at >= DAY_MS) recent.delete(id);
    else if (now - at < RENTED_WINDOW_MS) window++;
  });
  if (window >= RENTED_LIMIT) {
    return { bulk: true, message: `Listing not saved. ${RENTED_LIMIT} offices were marked Rented in the last 10 minutes, which is the limit. Wait 10 minutes, then carry on.` };
  }
  if (recent.size >= RENTED_DAY_LIMIT) {
    return { bulk: true, message: `Listing not saved. ${RENTED_DAY_LIMIT} offices were marked Rented in the last 24 hours, which is the limit. Try again tomorrow.` };
  }
  return null;
}

export type SaveSource = { ip: string | null; userAgent: string | null };

export function alertBulkRented(listingId: number | null, source: SaveSource): void {
  void sendAdminAlert(
    "bulk-rented",
    "Many offices are being marked Rented",
    `The site stopped a bulk change. Offices marked Rented in the last 24 hours: ${Array.from(recent.keys()).join(", ")}.\n` +
      `Refused: ${listingId ?? "a new office"}.\nComputer: ${source.ip ?? "unknown"}, ${source.userAgent ?? "unknown browser"}.\n\n` +
      `If nobody on the team is doing this, open these offices in the dashboard and set them back to Available.`,
  );
}

/** Call after a successful save. Counts new Rented marks and writes the log; never throws. */
export async function recordRentalChange(listingId: number, before: Rental | null, after: Rental, source: SaveSource, now = Date.now()): Promise<void> {
  const from = before?.rental_status ?? null;
  const to = after.rental_status ?? null;
  if (!to || from === to || (!from && to === "available")) return;
  if (to === "rented") recent.set(listingId, now);
  else recent.delete(listingId);
  if (!supabaseAdmin) return;
  try {
    const { error } = await supabaseAdmin.from("listing_status_log").insert({
      listing_id: listingId,
      from_status: from,
      to_status: to,
      ip: source.ip,
      user_agent: source.userAgent?.slice(0, 300) ?? null,
    });
    // The table comes from sql/listing-status-log.sql; without it saves still work.
    if (error) console.error("[rental-guard] status change not logged:", error.message);
  } catch (e) {
    console.error("[rental-guard] status change not logged:", e);
  }
}
