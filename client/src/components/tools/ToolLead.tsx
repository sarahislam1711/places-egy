import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { submitLead, type LocationSlug } from "@/lib/leads";
import { visitSource } from "@/lib/visit-source";
import { pageLanguage } from "@/lib/detect-language";
import { trackEvent } from "@/lib/analytics";
import { useLang } from "@/lib/ui-text";
import { toolInput } from "./ToolFields";

// The offer after a tool's result (24 Dec): the result is always free, this
// asks for details only for something extra. Posts to /api/leads like every
// other form. `summary` (English, for the team) goes in the lead's message;
// never pass salaries in it.

const T = {
  en: { name: "Name", phone: "Phone", email: "Email", sending: "Sending…", or: "Or send it on WhatsApp", fine: "Free, no commitment. We only use your details to reply to you.", errName: "Please add your name.", errPhone: "Please add a phone number we can reach you on.", errEmail: "Please add a valid email.", errSend: "Something went wrong. Please try again or WhatsApp us.", thanks: "Thank you. We've got it.", thanksBody: "A PLACES advisor will contact you shortly." },
  ar: { name: "الاسم", phone: "الهاتف", email: "البريد الإلكتروني", sending: "جارٍ الإرسال…", or: "أو أرسلها على واتساب", fine: "الخدمة مجانية، ونستخدم بياناتك للرد عليك فقط.", errName: "من فضلك اكتب اسمك.", errPhone: "من فضلك اكتب رقم هاتف نتواصل معك عليه.", errEmail: "من فضلك اكتب بريدًا إلكترونيًا صحيحًا.", errSend: "حدث خطأ. حاول مرة أخرى أو راسلنا على واتساب.", thanks: "شكرًا لك، وصلنا طلبك.", thanksBody: "سيتواصل معك أحد مستشاري PLACES قريبًا." },
};

export interface ToolLeadProps {
  toolId: string;
  title: string;
  text: string;
  cta: string;
  summary: string;
  whatsappText: string;
  locations?: LocationSlug[];
}

export function ToolLead({ toolId, title, text, cta, summary, whatsappText, locations = [] }: ToolLeadProps) {
  const { isAr } = useLang();
  const t = isAr ? T.ar : T.en;
  const [f, setF] = useState({ name: "", phone: "", email: "", website: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!f.name.trim()) return setError(t.errName);
    if (f.phone.trim().length < 6) return setError(t.errPhone);
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) return setError(t.errEmail);
    setStatus("sending");
    try {
      await submitLead({
        name: f.name.trim(),
        phone: f.phone.trim(),
        email: f.email.trim(),
        locations,
        message: `${summary}${isAr ? "\n(Arabic page, reply in Arabic)" : ""}`,
        lead_source: toolId,
        preferred_language: pageLanguage(),
        page_url: window.location.pathname,
        ...(f.website ? { website: f.website } : {}),
        ...visitSource(),
      });
      trackEvent("contact_form_submit", { source: toolId, page: window.location.pathname });
      setStatus("sent");
    } catch {
      setStatus("idle");
      setError(t.errSend);
    }
  };

  return (
    <section className="py-10 md:py-12">
      <div className="container mx-auto max-w-6xl px-6 md:px-10">
        <div className="grid gap-8 rounded-3xl bg-surface p-6 md:p-10 lg:grid-cols-[1fr_1.2fr] lg:gap-14">
          <div>
            <h2 className="font-serif text-2xl font-bold text-balance text-primary md:text-3xl">{title}</h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">{text}</p>
          </div>
          {status === "sent" ? (
            <div role="status" className="flex items-start gap-4 self-center">
              <CheckCircle2 className="h-8 w-8 shrink-0 text-whatsapp-ink" aria-hidden />
              <div>
                <p className="font-serif text-xl font-bold text-primary">{t.thanks}</p>
                <p className="mt-1 text-muted-foreground">{t.thanksBody}</p>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="relative space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-primary">{t.name}</span>
                  <input className={toolInput} value={f.name} onChange={set("name")} autoComplete="name" required />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-primary">{t.phone}</span>
                  <input className={toolInput} type="tel" dir="ltr" value={f.phone} onChange={set("phone")} autoComplete="tel" required />
                </label>
              </div>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-primary">{t.email}</span>
                <input className={toolInput} type="email" dir="ltr" value={f.email} onChange={set("email")} autoComplete="email" required />
              </label>
              {/* Honeypot: hidden from people, bots fill it. */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden value={f.website} onChange={set("website")} className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0 [clip-path:inset(50%)]" />
              {error && <p role="alert" className="text-sm font-medium text-accent">{error}</p>}
              <div data-cta-row data-contact-from="tool_form" className="flex flex-wrap items-center gap-3">
                <button type="submit" disabled={status === "sending"} className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-accent px-7 text-base font-semibold text-white transition-colors hover:bg-accent/90 disabled:opacity-60 sm:w-auto">
                  {status === "sending" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                  {status === "sending" ? t.sending : cta}
                </button>
                <a
                  href={`https://wa.me/201063618217?text=${encodeURIComponent(whatsappText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("whatsapp_click", { source: toolId })}
                  className="inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-6 text-base font-semibold text-primary hover:bg-whatsapp-hover sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden /> {t.or}
                </a>
              </div>
              <p className="text-sm text-muted-foreground">{t.fine}</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
