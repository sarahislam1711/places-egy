import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Loader2, Lock, X } from "lucide-react";
import { submitLead, readUtmFromLocation } from "@/lib/leads";
import { pageLanguage } from "@/lib/detect-language";
import { trackEvent } from "@/lib/analytics";
import { useLang } from "@/lib/ui-text";
import { toolInput } from "./ToolFields";

// Name + phone before a free tool shows its result (user, 25 Dec), in a pop-up
// that opens shortly after the visitor starts filling the calculator; the
// result stays blurred behind a "Show my result" button until then. The lead
// goes to /api/leads like every other form (dashboard + admin@ e-mail), with
// lead_source "<tool id>_result" and no e-mail. Once given, every tool opens
// on this device without asking again.

const UNLOCK_KEY = "places_tools_unlocked";

const T = {
  en: {
    title: "Your result is ready",
    close: "Close",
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
    close: "إغلاق",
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

export function ToolGate({ toolId, toolName, armed, children }: { toolId: string; toolName: string; armed: boolean; children: ReactNode }) {
  const { isAr } = useLang();
  const t = isAr ? T.ar : T.en;
  const [unlocked, setUnlocked] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const autoOpened = useRef(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const [f, setF] = useState({ name: "", phone: "", website: "" });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));

  // Read after mount: the page is also rendered to HTML at build time.
  useEffect(() => {
    if (storedUnlock()) setUnlocked(true);
  }, []);

  // First change in the calculator: open the pop-up once, after a short pause
  // so the visitor can finish typing the number.
  useEffect(() => {
    if (!armed || unlocked || autoOpened.current) return;
    const timer = setTimeout(() => {
      autoOpened.current = true;
      setDialogOpen(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, [armed, unlocked]);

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
      setUnlocked(true);
      setDialogOpen(false);
    } catch {
      setError(t.errSend);
    } finally {
      setSending(false);
    }
  };

  if (unlocked) return <>{children}</>;

  return (
    // Result and button share one grid cell, so the card keeps the result's height.
    <div className="grid overflow-hidden rounded-3xl">
      {/* The result stays hidden (blurred, not readable, not focusable) until the form is sent. */}
      <div aria-hidden inert className="pointer-events-none select-none blur-lg [grid-area:1/1] [&>*]:h-full">{children}</div>
      <div className="relative z-10 flex flex-col items-center justify-center gap-4 p-6 text-center [grid-area:1/1]">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white">
          <Lock className="h-5 w-5" aria-hidden />
        </span>
        <p className="font-serif text-2xl font-bold text-white">{t.title}</p>
        <button
          type="button"
          onClick={() => setDialogOpen(true)}
          className="inline-flex h-13 items-center justify-center rounded-full bg-accent-bright px-8 text-base font-semibold text-primary transition-colors hover:bg-accent-bright/90"
        >
          {t.cta}
        </button>
      </div>

      <DialogPrimitive.Root open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-primary/60 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 motion-reduce:animate-none" />
          <DialogPrimitive.Content
            dir={isAr ? "rtl" : "ltr"}
            onOpenAutoFocus={(e) => {
              e.preventDefault();
              nameRef.current?.focus();
            }}
            lang={isAr ? "ar" : undefined}
            className="fixed left-1/2 top-1/2 z-[61] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-card p-6 font-sans shadow-xl duration-200 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 motion-reduce:animate-none md:p-8"
          >
            <DialogPrimitive.Close className="absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-primary/60 transition-colors hover:bg-surface hover:text-primary">
              <X className="h-5 w-5" aria-hidden />
              <span className="sr-only">{t.close}</span>
            </DialogPrimitive.Close>
            <form onSubmit={onSubmit} noValidate className="relative">
              <div className="flex items-center gap-3 pe-8">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
                  <Lock className="h-5 w-5" aria-hidden />
                </span>
                <DialogPrimitive.Title className="font-serif text-xl font-bold text-balance text-primary md:text-2xl">{t.title}</DialogPrimitive.Title>
              </div>
              <DialogPrimitive.Description className="mt-3 text-base leading-relaxed text-muted-foreground">{t.text}</DialogPrimitive.Description>
              <div className="mt-5 space-y-4">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-primary">{t.name}</span>
                  <input ref={nameRef} className={toolInput} value={f.name} onChange={set("name")} autoComplete="name" required />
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
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  );
}
