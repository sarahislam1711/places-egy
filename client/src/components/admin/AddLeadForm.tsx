import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { adminFetch } from "@/lib/admin-fetch";
import { MANUAL_LEAD_SOURCES } from "@/lib/lead-labels";

// "Add lead": for people who reached the team outside the website (Hotdesk
// e-mails, WhatsApp messages, calls). Saved in the same list; nobody is e-mailed.

const input =
  "w-full h-10 rounded-lg border border-border bg-white px-3 text-sm text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";
const label = "block text-xs font-semibold text-primary mb-1";

const EMPTY = { source: "", name: "", phone: "", email: "", office: "", message: "" };

export function AddLeadForm({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const [f, setF] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const set = (key: keyof typeof EMPTY) => (e: { target: { value: string } }) => {
    setError(null);
    setF((p) => ({ ...p, [key]: e.target.value }));
  };

  const save = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      adminFetch("/api/admin/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-leads"] });
      onClose();
    },
    onError: (e) => setError((e as Error).message),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!f.source) return setError("Choose where the lead came from.");
    if (!f.name.trim()) return setError("Add the person's name.");
    if (!f.phone.trim() && !f.email.trim()) return setError("Add a phone number or an email.");
    if (f.email.trim() && !/^\S+@\S+\.\S+$/.test(f.email.trim())) return setError("Check the email address.");
    const office = f.office.replace(/\D/g, "");
    if (f.office.trim() && !office) return setError("The office number should be digits, such as 281715.");
    save.mutate({
      source: f.source,
      name: f.name.trim(),
      phone: f.phone.trim(),
      email: f.email.trim(),
      office_number: office ? Number(office) : null,
      message: f.message.trim(),
    });
  };

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Add lead" className="mb-6 rounded-2xl border border-border/60 bg-white p-5">
      <h2 className="text-lg font-serif font-bold text-primary">Add lead</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        For people who contacted you outside the website. They won't get any automatic emails.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className={label} htmlFor="lead-source">Where they came from</label>
          <select id="lead-source" value={f.source} onChange={set("source")} className={input}>
            <option value="">Choose…</option>
            {MANUAL_LEAD_SOURCES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="lead-name">Name</label>
          <input id="lead-name" value={f.name} onChange={set("name")} maxLength={120} className={input} />
        </div>
        <div>
          <label className={label} htmlFor="lead-phone">Phone</label>
          <input id="lead-phone" type="tel" value={f.phone} onChange={set("phone")} maxLength={40} className={input} />
        </div>
        <div>
          <label className={label} htmlFor="lead-email">Email</label>
          <input id="lead-email" type="email" value={f.email} onChange={set("email")} maxLength={200} className={input} />
        </div>
        <div>
          <label className={label} htmlFor="lead-office">Office number (optional)</label>
          <input id="lead-office" inputMode="numeric" value={f.office} onChange={set("office")} maxLength={12} placeholder="PLACES or Hotdesk number" className={input} />
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <label className={label} htmlFor="lead-message">What they need (optional)</label>
          <Textarea id="lead-message" value={f.message} onChange={set("message")} maxLength={2000} rows={2} className="bg-white text-sm resize-none" />
        </div>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-accent">{error}</p>}
      <div className="mt-4 flex gap-2">
        <Button type="submit" disabled={save.isPending} className="rounded-full bg-accent text-white hover:bg-accent/90">
          {save.isPending ? "Saving…" : "Save lead"}
        </Button>
        <Button type="button" variant="outline" onClick={onClose} className="rounded-full border-primary/20">Cancel</Button>
      </div>
    </form>
  );
}
