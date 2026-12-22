import { Fragment, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { adminFetch } from "@/lib/admin-fetch";

type PreviewListing = {
  id: number;
  warnings: string[];
  payload: { title: string; places_url: string; availability: { status: string } } & Record<string, unknown>;
};

type Preview = {
  mode: "off" | "preview" | "live";
  totals: { all: number; eligible: number; rented: number; withWarnings: number };
  listings: PreviewListing[];
};

const MODE_TEXT: Record<Preview["mode"], string> = {
  off: "Not connected yet. Nothing is being sent to Hotdesk.",
  preview: "Preview mode. Changes are logged on the server but not sent to Hotdesk.",
  live: "Live. Rent listings are being sent to Hotdesk.",
};

export function HotdeskManager() {
  const [onlyProblems, setOnlyProblems] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const { data, isLoading, error } = useQuery<Preview>({
    queryKey: ["hotdesk-preview"],
    queryFn: () => adminFetch("/api/admin/hotdesk/preview"),
  });

  if (isLoading) {
    return (
      <p className="flex items-center gap-2 text-muted-foreground py-8">
        <Loader2 className="w-4 h-4 animate-spin" /> Loading Hotdesk preview…
      </p>
    );
  }
  if (error || !data) {
    return <p className="text-accent py-8">Couldn't load the Hotdesk preview: {(error as Error)?.message}</p>;
  }

  const rows = onlyProblems ? data.listings.filter((l) => l.warnings.length > 0) : data.listings;

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-border/40 bg-white p-4 space-y-3">
        <p className="text-sm text-primary">
          Every listing with transaction type <strong>Rent</strong> (except test listings) goes to Hotdesk automatically.
          Sale and Income Property listings never do.
        </p>
        <p className="text-xs text-muted-foreground">{MODE_TEXT[data.mode]}</p>
        <div className="flex flex-wrap gap-2 text-xs">
          <Pill>{data.totals.eligible} going to Hotdesk</Pill>
          <Pill>{data.totals.rented} marked rented</Pill>
          <button
            type="button"
            onClick={() => setOnlyProblems((v) => !v)}
            aria-pressed={onlyProblems}
            className={`rounded-full border px-3 py-1 font-medium transition-colors ${
              onlyProblems ? "bg-amber-500 border-amber-500 text-white" : "bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100"
            }`}
          >
            {data.totals.withWarnings} with missing details
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-border/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/40 bg-primary/5 text-left">
                <th className="px-3 py-3 font-medium text-primary w-12">ID</th>
                <th className="px-4 py-3 font-medium text-primary">Title</th>
                <th className="px-4 py-3 font-medium text-primary">Status</th>
                <th className="px-4 py-3 font-medium text-primary">Missing</th>
                <th className="px-4 py-3 font-medium text-primary text-right">Data sent</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((l) => (
                <Fragment key={l.id}>
                  <tr className="border-b border-border/20">
                    <td className="px-3 py-3 text-[11px] font-mono text-muted-foreground tabular-nums">{l.id}</td>
                    <td className="px-4 py-3 text-primary max-w-[320px] truncate">
                      <a href={l.payload.places_url} target="_blank" rel="noreferrer" className="hover:underline">
                        {l.payload.title}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground capitalize">{l.payload.availability.status}</td>
                    <td className="px-4 py-3">
                      {l.warnings.length === 0 ? (
                        <span className="text-emerald-700">Complete</span>
                      ) : (
                        <span className="text-amber-700">{l.warnings.map((w) => WARNING_TEXT[w]?.short ?? w).join(", ")}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setOpen(open === l.id ? null : l.id)}
                        className="text-xs font-medium text-accent hover:underline"
                      >
                        {open === l.id ? "Hide" : "View"}
                      </button>
                    </td>
                  </tr>
                  {open === l.id && (
                    <tr className="border-b border-border/20 bg-primary/[0.02]">
                      <td colSpan={5} className="px-4 py-4">
                        <PayloadCard listing={l} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Readable view of what Hotdesk receives (29 Nov) ─────────────────────────
// Replaces the raw JSON dump. Works with any payload shape: known fields get
// plain-English labels, anything else is shown under a tidied-up key name.

const WARNING_TEXT: Record<string, { short: string; fix: string }> = {
  "no description": { short: "No description", fix: "Add a description in the Listings tab (Edit → Description)." },
  "no photos": { short: "No photos", fix: "Add photos in the Listings tab (Edit → Images)." },
  "missing price": { short: "No price", fix: "Add the price in the Listings tab." },
  "missing size": { short: "No size", fix: "Add the size (m²) in the Listings tab." },
  "location has no Hotdesk workspace": {
    short: "Area not on Hotdesk",
    fix: "This area isn't set up on Hotdesk yet. Ask Hotdesk to add it.",
  },
};

const LABELS: Record<string, string> = {
  title: "Title",
  summary: "Description",
  description: "Description",
  workspace_title: "Hotdesk workspace",
  price: "Price",
  "rules.price.month": "Price per month",
  currency: "Currency",
  "rules.currency": "Currency",
  price_period: "Price is per",
  price_per_sqm: "Price per m²",
  area_sqm: "Size (m²)",
  "rules.area": "Size (m²)",
  area: "District",
  "rules.area_name": "District",
  floor: "Floor",
  parking_spaces: "Parking spaces",
  finishing: "Finishing",
  "extra.finishing": "Finishing",
  maintenance_fees: "Maintenance fees",
  maintenance: "Maintenance",
  "extra.maintenance": "Maintenance",
  property_type: "Type",
  "extra.property_type": "Type",
  location: "Location",
  "rules.address": "Address",
  developer: "Developer",
  "extra.developer": "Developer",
  project: "Project",
  delivery_date: "Delivery date",
  "rules.building": "Building",
  "rules.street": "Street",
  "rules.capacity": "Capacity (people)",
  "rules.quantity": "Units",
  "availability.status": "Status",
  "availability.rented_since": "Rented since",
  "availability.available_from": "Available from",
  "availability.available_date_to_be_confirmed": "Available date to be confirmed",
  external_id: "Listing ID",
};
const SKIP = new Set(["places_url", "photos"]);
// Fine to leave empty: shown as a neutral dash, not as a problem.
const OPTIONAL = new Set([
  "availability.rented_since",
  "availability.available_from",
  "delivery_date",
  "maintenance",
  "extra.maintenance",
  "rules.building",
  "rules.street",
  "summary",
]);

const tidy = (path: string) =>
  path
    .split(".")
    .pop()!
    .replace(/_/g, " ")
    .replace(/^./, (c) => c.toUpperCase());

function flatten(obj: Record<string, unknown>, prefix = ""): Array<{ path: string; value: unknown }> {
  const out: Array<{ path: string; value: unknown }> = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (SKIP.has(path)) continue;
    if (v && typeof v === "object" && !Array.isArray(v)) out.push(...flatten(v as Record<string, unknown>, path));
    else out.push({ path, value: v });
  }
  return out;
}

function show(path: string, v: unknown): string | null {
  if (v === null || v === undefined) return null;
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (typeof v === "number") {
    if (v === 0 && /floor/.test(path)) return "Ground floor";
    return v.toLocaleString("en-US");
  }
  if (Array.isArray(v)) return v.length ? v.join(", ") : null;
  const s = String(v).replace(/^[\s|]+|[\s|]+$/g, "").trim();
  if (!s) return null;
  return path.endsWith("status") ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

export function PayloadCard({ listing }: { listing: PreviewListing }) {
  const p = listing.payload as Record<string, unknown>;
  const photos = (Array.isArray(p.photos) ? p.photos : []).map((x) => (typeof x === "string" ? x : (x as { url?: string })?.url)).filter(Boolean) as string[];
  const fields = flatten(p);
  const description = fields.find((f) => f.path === "summary" || f.path === "description");
  const rest = fields.filter((f) => f !== description);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-primary">What Hotdesk receives for this listing</p>
        <a href={String(p.places_url ?? "")} target="_blank" rel="noreferrer" className="text-xs font-medium text-accent hover:underline">
          Open the listing on PLACES ↗
        </a>
      </div>

      {listing.warnings.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
          <p className="text-sm font-semibold text-amber-900">Missing before Hotdesk can show it properly</p>
          <ul className="mt-1 space-y-0.5 text-sm text-amber-900">
            {listing.warnings.map((w) => (
              <li key={w}>
                <strong>{WARNING_TEXT[w]?.short ?? w}:</strong> {WARNING_TEXT[w]?.fix ?? "Fix this in the Listings tab."}
              </li>
            ))}
          </ul>
        </div>
      )}

      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 lg:grid-cols-4">
        {rest.map((f) => {
          const value = show(f.path, f.value);
          return (
            <div key={f.path} className="min-w-0">
              <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">{LABELS[f.path] ?? tidy(f.path)}</dt>
              <dd
                className={`mt-0.5 text-sm break-words ${value ? "text-primary" : OPTIONAL.has(f.path) ? "text-muted-foreground" : "text-amber-700"}`}
              >
                {value ?? (OPTIONAL.has(f.path) ? "—" : "Not set")}
              </dd>
            </div>
          );
        })}
      </dl>

      {description && (
        <div>
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Description</p>
          {show(description.path, description.value) ? (
            <p className="mt-0.5 whitespace-pre-line text-sm text-primary">{show(description.path, description.value)}</p>
          ) : (
            <p className="mt-0.5 text-sm text-amber-700">Not set</p>
          )}
        </div>
      )}

      <div>
        <p className="text-[11px] uppercase tracking-wide text-muted-foreground">Photos ({photos.length})</p>
        {photos.length ? (
          <div className="mt-1.5 flex flex-wrap gap-2">
            {photos.slice(0, 8).map((src) => (
              <img key={src} src={src} alt="" loading="lazy" className="h-16 w-24 rounded-md object-cover border border-border/40" />
            ))}
            {photos.length > 8 && (
              <span className="flex h-16 w-24 items-center justify-center rounded-md bg-primary/5 text-xs text-muted-foreground">
                +{photos.length - 8} more
              </span>
            )}
          </div>
        ) : (
          <p className="mt-0.5 text-sm text-amber-700">No photos</p>
        )}
      </div>

      <details className="text-xs text-muted-foreground">
        <summary className="cursor-pointer select-none hover:text-primary">Technical data (for whoever maintains the Hotdesk connection)</summary>
        <pre className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap break-all rounded-md bg-primary/5 p-3 text-[11px] leading-relaxed">
          {JSON.stringify(listing.payload, null, 2)}
        </pre>
      </details>
    </div>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-primary/5 border border-border/40 px-3 py-1 font-medium text-primary">{children}</span>
  );
}
