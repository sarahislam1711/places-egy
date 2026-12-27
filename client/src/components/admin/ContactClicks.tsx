import { useQuery } from "@tanstack/react-query";
import { MessageCircle, Phone } from "lucide-react";
import { adminFetch } from "@/lib/admin-fetch";
import { type ContactClick } from "@/lib/leads";
import { buttonLabel, humanizeSlug, pageLabel, sourceLabel } from "@/lib/lead-labels";
import { SourcePill, formatDate } from "./lead-source-pill";

// WhatsApp and phone clicks on the site: when, which button, which page, and
// where the visit came from. No names: a click doesn't say who it was.

export function ContactClicks() {
  const { data: clicks = [], isLoading, error } = useQuery<ContactClick[]>({
    queryKey: ["admin-contact-clicks"],
    queryFn: () => adminFetch("/api/admin/contact-clicks"),
  });

  return (
    <div>
      <p className="mb-5 max-w-3xl text-sm text-muted-foreground">
        Each row is one click on a WhatsApp or phone button. It doesn't show who clicked, or whether they went on to
        message or call. When someone does get in touch, add them with "Add lead".
      </p>
      {isLoading ? (
        <p className="py-16 text-center text-muted-foreground">Loading clicks…</p>
      ) : error ? (
        <p role="alert" className="py-8 text-accent">Couldn't load the clicks: {(error as Error).message}</p>
      ) : clicks.length === 0 ? (
        <p className="py-16 text-center text-muted-foreground">No clicks yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/40 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/40 text-start text-xs uppercase tracking-wider text-muted-foreground">
                {["Date", "Clicked", "Came from", "Button", "Page"].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 text-start font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {clicks.map((c) => (
                <tr key={c.id} className="border-b border-border/20 last:border-0">
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">{formatDate(c.created_at)}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-primary">
                    <span className="inline-flex items-center gap-1.5">
                      {c.kind === "whatsapp" ? <MessageCircle className="h-4 w-4 text-whatsapp-ink" aria-hidden /> : <Phone className="h-4 w-4" aria-hidden />}
                      {c.kind === "whatsapp" ? "WhatsApp" : "Phone"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <SourcePill label={sourceLabel(c.utm_source, c.utm_medium)} />
                    {c.utm_campaign && <div className="mt-1 text-xs text-muted-foreground">Campaign: {humanizeSlug(c.utm_campaign)}</div>}
                  </td>
                  <td className="px-4 py-3 text-primary">{buttonLabel(c.button)}</td>
                  <td className="px-4 py-3">
                    <a href={c.page_url} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                      <bdi>{pageLabel(c.page_url)}</bdi>
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
