import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Loader2, Lock } from "lucide-react";
import { submitLead, readUtmFromLocation } from "@/lib/leads";
import { pageLanguage } from "@/lib/detect-language";
import { trackEvent } from "@/lib/analytics";
import { useLang } from "@/lib/ui-text";
import { toolInput } from "./ToolFields";

// Name + phone before a free tool shows its result (user, 25 Dec). The lead
// goes to /api/leads like every other form (dashboard + admin@ e-mail), with
// lead_source "<tool id>_result" and no e-mail. Once given, every tool opens
// on this device without asking again.

const UNLOCK_KEY = "places_tools_unlocked";

const T = {
  en: {
    title: "Your result is ready",
    text: "Add your name and phone number to see it. Free, and no commitment.",
    name: "Name",
    phone: "Phone number",
    cta: "Show my result",
    sending: "One moment…",
    fine: "We only use your number to help with your office search.",
    errName: "Please add your name.",
    errPhone: "Please add a phone number we can reach you on.",
    errSend: "Something went wrong. Please try again.",
  },
  ar: {
    title: "النتيجة جاهزة",
    text: "أضف اسمك ورقم هاتفك لعرضها. الخدمة مجانية ودون أي التزام.",
    name: "الاسم",
    phone: "رقم الهاتف",
    cta: "اعرض النتيجة",
    sending: "لحظة واحدة…",
    fine: "نستخدم رقمك فقط لمساعدتك في البحث عن مكتب.",
    errName: "من فضلك اكتب اسمك.",
    errPhone: "من فضلك اكتب رقم هاتف نتواصل معك عليه.",
    errSend: "حدث خطأ. حاول مرة أخرى.",
  },
};

function storedUnlock(): boolean {
  try {
    return window.localStorage.getItem(UNLOCK_KEY) === "1";
  } catch {
    return false;
  }
}

export function ToolGate({ toolId, toolName, children }: { toolId: string; toolName: string; children: ReactNode }) {
  const { isAr } = useLang();
  const t = isAr ? T.ar : T.en;
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: "", phone: "", website: "" });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));

  // Read after mount: the page is also rendered to HTML at build time.
  useEffect(() => {
    if (storedUnlock()) setOpen(true);
  }, []);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!f.name.trim()) return setError(t.errName);
    if (f.phone.replace(/\D/g, "").length < 7) return setError(t.errPhone);
    setSending(true);
    try {
      await submitLead({
        name: f.name.trim(),
        phone: f.phone.trim(),
        email: "",
        locations: [],
        message: `Asked to see the ${toolName} result.${isAr ? "\n(Arabic page, reply in Arabic)" : ""}`,
        lead_source: `${toolId}_result`,
        preferred_language: pageLanguage(),
        page_url: window.location.pathname,
        ...(f.website ? { website: f.website } : {}),
        ...readUtmFromLocation(),
      });
      trackEvent("contact_form_submit", { source: `${toolId}_result`, page: window.location.pathname });
      try {
        window.localStorage.setItem(UNLOCK_KEY, "1");
      } catch {
        /* private mode: unlocked for this visit only */
      }
      setOpen(true);
    } catch {
      setError(t.errSend);
    } finally {
      setSending(false);
    }
  };

  if (open) return <>{children}</>;

  return (
    // Result and form share one grid cell, so the card is as tall as the taller of the two.
    <div className="grid overflow-hidden rounded-3xl">
      {/* The result stays hidden (blurred, not readable, not focusable) until the form is sent. */}
      <div aria-hidden inert className="pointer-events-none select-none blur-sm [grid-area:1/1] [&>*]:h-full">{children}</div>
      <div className="flex items-center justify-center p-4 [grid-area:1/1] md:p-6">
        <form onSubmit={onSubmit} noValidate className="relative w-full max-w-md rounded-2xl bg-card p-6 shadow-xl md:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
              <Lock className="h-5 w-5" aria-hidden />
            </span>
            <h2 className="font-serif text-xl font-bold text-balance text-primary md:text-2xl">{t.title}</h2>
          </div>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">{t.text}</p>
          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-primary">{t.name}</span>
              <input className={toolInput} value={f.name} onChange={set("name")} autoComplete="name" required />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-primary">{t.phone}</span>
              <input className={toolInput} type="tel" dir="ltr" inputMode="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" required />
            </label>
          </div>
          {/* Honeypot: hidden from people, bots fill it. */}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden value={f.website} onChange={set("website")} className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0 [clip-path:inset(50%)]" />
          {error && <p role="alert" className="mt-3 text-sm font-medium text-accent">{error}</p>}
          <button type="submit" disabled={sending} className="mt-5 inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-accent px-7 text-base font-semibold text-white transition-colors hover:bg-accent/90 disabled:opacity-60">
            {sending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
            {sending ? t.sending : t.cta}
          </button>
          <p className="mt-3 text-sm text-muted-foreground">{t.fine}</p>
        </form>
      </div>
    </div>
  );
}
