import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, Mail, Phone, Plus, ExternalLink, ChevronDown, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { adminFetch } from "@/lib/admin-fetch";
import { type Lead, type LeadStatus } from "@/lib/leads";
import { MANUAL_LEAD_FORM, buttonLabel, formLabel, humanizeSlug, magnetLabel, pageLabel, sourceLabel } from "@/lib/lead-labels";
import { AddLeadForm } from "./AddLeadForm";
import { ContactClicks } from "./ContactClicks";
import { SourcePill, formatDate } from "./lead-source-pill";

// Leads dashboard tab. Read-mostly view of every submission from the site's
// forms, plus leads the team adds by hand and the WhatsApp / phone clicks.
// Codes are shown in plain words (lib/lead-labels.ts). Team uses this to work the queue: view details, mark contacted,
// add notes, delete spam.

const STATUS_STYLES: Record<LeadStatus, string> = {
  new: "bg-accent/10 text-accent",
  contacted: "bg-blue-100 text-blue-700",
  qualified: "bg-purple-100 text-purple-700",
  won: "bg-emerald-100 text-emerald-700",
  lost: "bg-neutral-200 text-neutral-600",
};

const STATUS_OPTIONS: LeadStatus[] = ["new", "contacted", "qualified", "won", "lost"];

const leadSource = (l: Lead) => sourceLabel(l.utm_source, l.utm_medium);

export function LeadsManager() {
  const queryClient = useQueryClient();
  const [expanded, setExpanded] = useState<number | null>(null);
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [view, setView] = useState<"leads" | "clicks">("leads");
  const [adding, setAdding] = useState(false);

  const { data: allLeads = [], isLoading } = useQuery<Lead[]>({
    queryKey: ["admin-leads"],
    queryFn: () => adminFetch("/api/admin/leads"),
  });

  // Sources across the current lead set, in plain words, for the filter.
  // "Unknown" = nothing was saved (all leads before 27 Dec 2026) or the
  // browser gave no clue.
  const sourceCounts = (() => {
    const counts = new Map<string, number>();
    for (const l of allLeads) {
      const key = leadSource(l);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  })();

  const leads = sourceFilter === "all"
    ? allLeads
    : allLeads.filter((l) => leadSource(l) === sourceFilter);

  // Summary metrics for the four-card row at the top of the dashboard.
  // Week is defined as the last 7 rolling days ending now (not calendar
  // weeks starting on Monday) — matches how a merchant thinks about
  // pipeline: "leads I got in the last 7 days" vs "the 7 days before that".
  const summary = (() => {
    const now = Date.now();
    const DAY = 24 * 60 * 60 * 1000;
    const thisWeekCutoff = now - 7 * DAY;
    const lastWeekCutoff = now - 14 * DAY;

    const thisWeek: Lead[] = [];
    const lastWeek: Lead[] = [];
    for (const l of allLeads) {
      const ts = new Date(l.created_at).getTime();
      if (ts >= thisWeekCutoff) thisWeek.push(l);
      else if (ts >= lastWeekCutoff) lastWeek.push(l);
    }

    // % change vs previous 7 days. If last week was zero, we can't compute
    // a percentage — show a plain arrow instead. If this week is zero too,
    // it's a flat "no change" state.
    const thisCount = thisWeek.length;
    const lastCount = lastWeek.length;
    let deltaLabel: string;
    let deltaDirection: "up" | "down" | "flat";
    if (lastCount === 0 && thisCount === 0) {
      deltaLabel = "—";
      deltaDirection = "flat";
    } else if (lastCount === 0) {
      deltaLabel = `+${thisCount}`;
      deltaDirection = "up";
    } else {
      const pct = Math.round(((thisCount - lastCount) / lastCount) * 100);
      if (pct > 0) {
        deltaLabel = `+${pct}%`;
        deltaDirection = "up";
      } else if (pct < 0) {
        deltaLabel = `${pct}%`;
        deltaDirection = "down";
      } else {
        deltaLabel = "0%";
        deltaDirection = "flat";
      }
    }

    // Top source among this-week leads. Ties broken by insertion order.
    const sourceTallies = new Map<string, number>();
    for (const l of thisWeek) {
      const key = leadSource(l);
      sourceTallies.set(key, (sourceTallies.get(key) ?? 0) + 1);
    }
    let topSource = "—";
    let topSourceCount = 0;
    for (const [k, v] of sourceTallies.entries()) {
      if (v > topSourceCount) {
        topSource = k;
        topSourceCount = v;
      }
    }

    // Top converting page — from lead_source column (which stores the
    // page path or form context). If none of the leads have it populated,
    // fall back to an em-dash.
    const pageTallies = new Map<string, number>();
    for (const l of thisWeek) {
      if (l.lead_source === MANUAL_LEAD_FORM) continue; // not a form on the site
      const key = formLabel(l.lead_source);
      pageTallies.set(key, (pageTallies.get(key) ?? 0) + 1);
    }
    let topPage = "—";
    let topPageCount = 0;
    for (const [k, v] of pageTallies.entries()) {
      if (v > topPageCount) {
        topPage = k;
        topPageCount = v;
      }
    }

    return {
      thisCount,
      lastCount,
      deltaLabel,
      deltaDirection,
      topSource,
      topSourceCount,
      topPage,
      topPageCount,
    };
  })();

  const updateMutation = useMutation({
    mutationFn: async ({ id, patch }: { id: number; patch: Partial<Lead> }) => {
      return adminFetch(`/api/admin/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-leads"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) =>
      adminFetch(`/api/admin/leads/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-leads"] });
    },
    // Surface the actual error to the admin instead of silently failing.
    // Common causes: session expired (401), Supabase RLS blocking the
    // delete, or the row was already gone.
    onError: (err: Error) => {
      window.alert(
        `Delete failed: ${err.message}\n\nIf this keeps happening, log out + back in (session may have expired), or check the browser console for details.`,
      );
    },
  });

  const handleDelete = (id: number, name: string) => {
    if (window.confirm(`Delete lead from "${name}"? This can't be undone.`)) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {([["leads", "Leads"], ["clicks", "WhatsApp and phone clicks"]] as const).map(([key, text]) => (
            <button
              key={key}
              type="button"
              aria-pressed={view === key}
              onClick={() => setView(key)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                view === key ? "border-primary bg-primary text-white" : "border-primary/20 text-primary hover:border-primary/50"
              }`}
            >
              {text}
            </button>
          ))}
        </div>
        <Button type="button" onClick={() => setAdding(true)} className="rounded-full bg-accent text-white hover:bg-accent/90">
          <Plus className="me-1.5 h-4 w-4" /> Add lead
        </Button>
      </div>

      {adding && <AddLeadForm onClose={() => setAdding(false)} />}
      {view === "clicks" ? <ContactClicks /> : <>
      {/* Summary row — four rolling-7-day metrics at a glance. Renders
          before any lead rows so the admin sees the pulse of the site
          before scanning the queue. Hides on empty state to avoid a row
          of zeros scaring off a new install. */}
      {allLeads.length > 0 && (
        <div className="mb-6 grid grid-cols-2 md:grid-cols-4 gap-3">
          {/* Leads this week + delta vs previous 7 days */}
          <div className="bg-white rounded-xl border border-border/40 p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
              Leads · Last 7 Days
            </p>
            <div className="flex items-baseline gap-2">
              <p className="font-serif text-3xl font-bold text-primary leading-none">
                {summary.thisCount}
              </p>
              <span
                className={`inline-flex items-center gap-0.5 text-xs font-semibold ${
                  summary.deltaDirection === "up"
                    ? "text-emerald-600"
                    : summary.deltaDirection === "down"
                      ? "text-rose-600"
                      : "text-muted-foreground"
                }`}
              >
                {summary.deltaDirection === "up" ? (
                  <TrendingUp className="w-3 h-3" />
                ) : summary.deltaDirection === "down" ? (
                  <TrendingDown className="w-3 h-3" />
                ) : (
                  <Minus className="w-3 h-3" />
                )}
                {summary.deltaLabel}
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-1.5">
              vs {summary.lastCount} previous 7d
            </p>
          </div>

          {/* All-time lead count — grows monotonically, easy morale metric */}
          <div className="bg-white rounded-xl border border-border/40 p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
              All-Time Leads
            </p>
            <p className="font-serif text-3xl font-bold text-primary leading-none">
              {allLeads.length}
            </p>
            <p className="text-[11px] text-muted-foreground mt-1.5">
              across every channel
            </p>
          </div>

          {/* Top source this week — where to double down on marketing */}
          <div className="bg-white rounded-xl border border-border/40 p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
              Top Source · 7d
            </p>
            <p className="font-serif text-xl font-bold text-primary leading-tight truncate">
              {summary.topSource}
            </p>
            <p className="text-[11px] text-muted-foreground mt-1.5">
              {summary.topSourceCount} lead
              {summary.topSourceCount === 1 ? "" : "s"}
            </p>
          </div>

          {/* Top converting form */}
          <div className="bg-white rounded-xl border border-border/40 p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
              Top Form · 7d
            </p>
            <p className="font-serif text-xl font-bold text-primary leading-tight truncate" title={summary.topPage}>
              {summary.topPage}
            </p>
            <p className="text-[11px] text-muted-foreground mt-1.5">
              {summary.topPageCount} lead
              {summary.topPageCount === 1 ? "" : "s"}
            </p>
          </div>
        </div>
      )}

      <div className="mb-5 flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Every form sent from the website, and the leads your team adds. Click a
          row for the full message, page, button and notes.
        </p>

        {/* Source filter. Counts
            reflect the un-filtered totals so the admin can see channel
            volume at a glance. */}
        {allLeads.length > 0 && (
          <div className="flex items-center gap-2">
            <label className="text-xs text-muted-foreground">Source:</label>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="text-xs font-medium px-3 py-1.5 rounded-full border border-border/60 bg-white text-primary focus:outline-none focus:border-accent"
            >
              <option value="all">All ({allLeads.length})</option>
              {Array.from(sourceCounts.entries())
                .sort((a, b) => b[1] - a[1])
                .map(([source, count]) => (
                  <option key={source} value={source}>
                    {source} ({count})
                  </option>
                ))}
            </select>
          </div>
        )}
      </div>

      {isLoading ? (
        <p className="text-muted-foreground text-center py-8 md:py-12">
          Loading leads…
        </p>
      ) : leads.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-border/40">
          <p className="text-muted-foreground mb-1">No leads yet.</p>
          <p className="text-xs text-muted-foreground">
            Submissions will show up here as soon as visitors fill any of the
            site's forms.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-border/40 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/40 bg-primary/5">
                  <th className="text-left px-4 py-3 font-medium text-primary">When</th>
                  <th className="text-left px-4 py-3 font-medium text-primary">Name</th>
                  <th className="text-left px-4 py-3 font-medium text-primary">Contact</th>
                  <th className="text-left px-4 py-3 font-medium text-primary">Source</th>
                  <th className="text-left px-4 py-3 font-medium text-primary">Status</th>
                  <th className="text-right px-4 py-3 font-medium text-primary">Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <>
                    <tr
                      key={lead.id}
                      className="border-b border-border/20 hover:bg-primary/5 cursor-pointer transition-colors"
                      onClick={() =>
                        setExpanded(expanded === lead.id ? null : lead.id)
                      }
                    >
                      <td className="px-4 py-3 text-muted-foreground text-xs whitespace-nowrap">
                        {formatDate(lead.created_at)}
                      </td>
                      <td className="px-4 py-3 font-medium text-primary">
                        {lead.name}
                      </td>
                      <td className="px-4 py-3 text-primary/80">
                        <div className="flex items-center gap-3 text-xs">
                          {lead.email && (
                            <a
                              href={`mailto:${lead.email}`}
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1 hover:text-accent"
                            >
                              <Mail className="w-3 h-3" /> {lead.email}
                            </a>
                          )}
                          {lead.phone && (
                            <a
                              href={`tel:${lead.phone}`}
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1 hover:text-accent"
                            >
                              <Phone className="w-3 h-3" /> {lead.phone}
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {/* Where they came from, then which form they used. */}
                        <SourcePill label={leadSource(lead)} />
                        <div className="mt-1 text-primary/80">{formLabel(lead.lead_source)}</div>
                        {/* Sent from an Arabic page (/ar/…): reply in Arabic. */}
                        {lead.page_url && /^\/ar(\/|$)/.test(lead.page_url) && (
                          <span className="mt-1 inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                            Arabic page · reply in Arabic
                          </span>
                        )}
                        {lead.magnet && (
                          <div className="text-muted-foreground">
                            Asked for: {magnetLabel(lead.magnet)}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {/* Custom-styled select — native chevron hidden so
                            the caret sits snugly next to the label instead
                            of floating on the far right of the pill. */}
                        <div className="relative inline-block">
                          <select
                            value={lead.status}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) =>
                              updateMutation.mutate({
                                id: lead.id,
                                patch: { status: e.target.value as LeadStatus },
                              })
                            }
                            className={`appearance-none text-xs font-medium pl-3 pr-7 py-1 rounded-full border-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30 ${STATUS_STYLES[lead.status]}`}
                          >
                            {STATUS_OPTIONS.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            className="w-3 h-3 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-70"
                            aria-hidden="true"
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(lead.id, lead.name);
                          }}
                          className="w-8 h-8 rounded-full bg-accent/5 flex items-center justify-center text-accent hover:bg-accent hover:text-white transition-colors ml-auto"
                          aria-label="Delete lead"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                    {expanded === lead.id && (
                      <tr className="border-b border-border/20 bg-primary/[0.02]">
                        <td colSpan={6} className="px-6 py-4 space-y-3">
                          {lead.message && (
                            <div>
                              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                                {lead.lead_source === MANUAL_LEAD_FORM ? "What they need" : "Their message"}
                              </p>
                              <p dir="auto" className="text-sm text-primary whitespace-pre-wrap bg-white p-3 rounded-md border border-border/40">
                                {lead.message}
                              </p>
                            </div>
                          )}
                          {lead.locations && lead.locations.length > 0 && (
                            <div>
                              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                                Locations of interest
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {lead.locations.map((loc) => (
                                  <span
                                    key={loc}
                                    className="text-xs font-medium px-2.5 py-1 rounded-full bg-primary/10 text-primary"
                                  >
                                    {humanizeSlug(loc)}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                            {lead.page_url && (
                              <div>
                                <p className="font-bold uppercase text-muted-foreground mb-0.5">
                                  Sent from
                                </p>
                                <a
                                  href={lead.page_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-accent hover:underline inline-flex items-center gap-1"
                                >
                                  <bdi>{pageLabel(lead.page_url)}</bdi> <ExternalLink className="w-3 h-3" />
                                </a>
                              </div>
                            )}
                            {lead.listing_id && (
                              <div>
                                <p className="font-bold uppercase text-muted-foreground mb-0.5">
                                  Listing #
                                </p>
                                <p className="text-primary">{lead.listing_id}</p>
                              </div>
                            )}
                            {lead.form_button && (
                              <div>
                                <p className="font-bold uppercase text-muted-foreground mb-0.5">
                                  Button
                                </p>
                                <p className="text-primary">{buttonLabel(lead.form_button)}</p>
                              </div>
                            )}
                            {lead.utm_campaign && (
                              <div>
                                <p className="font-bold uppercase text-muted-foreground mb-0.5">
                                  Campaign
                                </p>
                                <p className="text-primary">{humanizeSlug(lead.utm_campaign)}</p>
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                              Internal notes
                            </p>
                            <Textarea
                              defaultValue={lead.notes ?? ""}
                              onBlur={(e) => {
                                const next = e.target.value.trim() || null;
                                if (next !== lead.notes) {
                                  updateMutation.mutate({
                                    id: lead.id,
                                    patch: { notes: next },
                                  });
                                }
                              }}
                              placeholder="Add follow-up notes here (auto-saves when you click away)…"
                              rows={2}
                              className="bg-white text-sm resize-none"
                            />
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      </>}
    </div>
  );
}
