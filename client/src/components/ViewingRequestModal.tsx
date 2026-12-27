import { useEffect, useRef, useState } from "react";
import { textLang } from "@/lib/i18n";
import { X, Loader2, Check, CalendarCheck, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { submitLead } from "@/lib/leads";
import { visitSource } from "@/lib/visit-source";
import { trackEvent } from "@/lib/analytics";
import type { Listing } from "@/lib/supabase";
import { useLang } from "@/lib/ui-text";

// "Book a viewing" for one listing. Rebuilt 22 Dec after GA4 showed 366
// listing views → 4 opens → 0 sent: the form now shows the office, asks only
// for a name and a WhatsApp number (email optional), offers one-tap timing,
// and has a WhatsApp way out for people who would rather chat.
const VR = {
  en: {
    close: "Close",
    doneTitle: "Request received",
    doneText: "A PLACES advisor will contact you shortly, usually on WhatsApp, to arrange the viewing and send similar options.",
    eyebrow: "Book a viewing",
    title: "See this office in person",
    reassure: "Free, no obligation. An advisor usually replies the same day.",
    when: "When would you like to visit?",
    timing: { this_week: "This week", next_week: "Next week", not_sure: "Not sure yet" },
    name: "Name",
    phone: "WhatsApp or phone number",
    email: "Email",
    optional: "(optional)",
    sending: "Sending…",
    submit: "Request a viewing",
    orWhatsapp: "Prefer WhatsApp?",
    sendWhatsapp: "Send this request on WhatsApp",
    consent: "By submitting, you agree PLACES may contact you about this and similar office listings.",
    error: "Something went wrong",
  },
  ar: {
    close: "إغلاق",
    doneTitle: "تم استلام طلبك",
    doneText: "سيتواصل معك مستشار من PLACES قريبًا، عادةً عبر واتساب، لترتيب المعاينة وإرسال وحدات مشابهة.",
    eyebrow: "احجز معاينة",
    title: "شاهد هذا المكتب على الطبيعة",
    reassure: "مجانًا ودون أي التزام، ويرد عليك مستشار عادةً في اليوم نفسه.",
    when: "متى تفضل المعاينة؟",
    timing: { this_week: "هذا الأسبوع", next_week: "الأسبوع القادم", not_sure: "لم أحدد بعد" },
    name: "الاسم",
    phone: "رقم واتساب أو الهاتف",
    email: "البريد الإلكتروني",
    optional: "(اختياري)",
    sending: "جارٍ الإرسال…",
    submit: "اطلب المعاينة",
    orWhatsapp: "تفضل واتساب؟",
    sendWhatsapp: "أرسل الطلب عبر واتساب",
    consent: "بالإرسال، توافق على أن تتواصل معك PLACES بخصوص هذه الوحدة ووحدات مكتبية مشابهة.",
    error: "حدث خطأ، من فضلك حاول مرة أخرى",
  },
};

type Timing = "this_week" | "next_week" | "not_sure";
const TIMINGS: Timing[] = ["this_week", "next_week", "not_sure"];
// Sent to the team in English whatever the page language.
const TIMING_FOR_TEAM: Record<Timing, string> = {
  this_week: "This week",
  next_week: "Next week",
  not_sure: "Not sure yet",
};

/** The office the form is about, shown at the top so the visitor knows what they are booking. */
export interface ViewingSummary {
  title: string;
  priceLabel?: string;
  image?: string;
  /** wa.me link with the office already in the message. */
  whatsappHref: string;
}

interface Props {
  listing: Listing | null; // The listing they clicked from — for context in the lead
  summary?: ViewingSummary;
  open: boolean;
  /** Which button opened the form, saved with the lead (labels in lib/lead-labels.ts). */
  button?: string;
  onClose: () => void;
}

export function ViewingRequestModal({ listing, summary, open, button, onClose }: Props) {
  const { lang, isAr } = useLang();
  const T = VR[textLang(lang)];
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [timing, setTiming] = useState<Timing | null>(null);
  const [website, setWebsite] = useState(""); // Honeypot — invisible to real users
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorText, setErrorText] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Focus the first field on computers only: on phones the keyboard would
  // cover half the form before the visitor has even read it.
  useEffect(() => {
    if (!open) return;
    trackEvent("viewing_request_open", {
      listing_id: listing?.id ?? null,
    });
    const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer) return;
    const t = setTimeout(() => nameInputRef.current?.focus(), 100);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Escape closes.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setErrorText(null);
    try {
      await submitLead({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        message: timing ? `Preferred viewing time: ${TIMING_FOR_TEAM[timing]}` : undefined,
        locations: [],
        lead_source: "viewing_request",
        form_button: button,
        preferred_language: textLang(lang),
        listing_id: listing?.id,
        page_url: typeof window !== "undefined" ? window.location.href : undefined,
        website, // honeypot
        ...visitSource(),
      });
      trackEvent("viewing_request_submit", {
        listing_id: listing?.id ?? null,
        timing: timing ?? "not_given",
        with_email: email.trim() ? "yes" : "no",
      });
      setStatus("sent");
      // Auto-close after a beat so the visitor sees the confirmation.
      setTimeout(() => {
        onClose();
        // Reset for next open (if any).
        setName("");
        setEmail("");
        setPhone("");
        setTiming(null);
        setStatus("idle");
      }, 2600);
    } catch (err) {
      setErrorText(isAr ? T.error : (err as Error).message ?? T.error);
      setStatus("error");
    }
  };

  if (!open) return null;

  const labelCls = "block text-sm font-medium text-primary mb-1.5";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="viewing-request-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary/70 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        dir={isAr ? "rtl" : "ltr"}
        lang={isAr ? "ar" : undefined}
        className="relative w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200"
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label={T.close}
          className="absolute end-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-primary/5 hover:text-primary transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        {status === "sent" ? (
          <div className="p-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500">
              <Check className="h-6 w-6 text-white" strokeWidth={3} />
            </div>
            <h3 className="font-serif text-xl font-bold text-primary mb-2">
              {T.doneTitle}
            </h3>
            <p className="text-sm text-muted-foreground">
              {T.doneText}
            </p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="p-6 pb-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/10">
                  <CalendarCheck className="h-4 w-4 text-accent" />
                </div>
                <p className="text-xs font-bold uppercase tracking-widest text-accent">
                  {T.eyebrow}
                </p>
              </div>
              <h3
                id="viewing-request-title"
                className="font-serif text-xl md:text-2xl font-bold text-primary leading-tight text-balance pe-8"
              >
                {T.title}
              </h3>
              <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                {T.reassure}
              </p>

              {/* The office being booked */}
              {summary && (
                <div className="mt-4 flex items-center gap-3 rounded-xl bg-surface p-2.5">
                  {summary.image && (
                    <img
                      src={summary.image}
                      alt=""
                      className="h-14 w-20 shrink-0 rounded-lg object-cover bg-muted"
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-primary leading-snug line-clamp-2">{summary.title}</p>
                    {summary.priceLabel && (
                      <p className="text-sm text-muted-foreground mt-0.5" dir="auto">{summary.priceLabel}</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="px-6 pb-6 space-y-4">
              {/* Honeypot — hidden from users, catches bots that auto-fill everything */}
              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: "-10000px",
                  width: "1px",
                  height: "1px",
                  overflow: "hidden",
                }}
              />

              {/* One tap for timing (optional) */}
              <fieldset>
                <legend className={labelCls}>{T.when}</legend>
                <div className="flex flex-wrap gap-2">
                  {TIMINGS.map((key) => {
                    const on = timing === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setTiming(on ? null : key)}
                        disabled={status === "sending"}
                        className={`rounded-full border px-3.5 py-2 text-sm font-medium transition-colors ${
                          on
                            ? "border-primary bg-primary text-white"
                            : "border-border bg-white text-primary hover:border-primary/40"
                        }`}
                      >
                        {T.timing[key]}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <label htmlFor="viewing-name" className={labelCls}>
                  {T.name}
                </label>
                <Input
                  ref={nameInputRef}
                  id="viewing-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={status === "sending"}
                  className="bg-white h-11"
                />
              </div>
              <div>
                <label htmlFor="viewing-phone" className={labelCls}>
                  {T.phone}
                </label>
                <Input
                  id="viewing-phone"
                  type="tel"
                  inputMode="tel"
                  required
                  minLength={7}
                  autoComplete="tel"
                  dir="ltr"
                  placeholder="010 0000 0000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={status === "sending"}
                  className="bg-white h-11 text-start rtl:text-end"
                />
              </div>
              <div>
                <label htmlFor="viewing-email" className={labelCls}>
                  {T.email} <span className="font-normal text-muted-foreground">{T.optional}</span>
                </label>
                <Input
                  id="viewing-email"
                  type="email"
                  autoComplete="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={status === "sending"}
                  className="bg-white h-11 text-start rtl:text-end"
                />
              </div>

              <Button
                type="submit"
                disabled={status === "sending"}
                className="w-full bg-accent hover:bg-accent/90 text-white h-12 rounded-full text-base"
              >
                {status === "sending" ? (
                  <>
                    <Loader2 className="w-4 h-4 me-2 animate-spin" />
                    {T.sending}
                  </>
                ) : (
                  <>
                    <CalendarCheck className="w-4 h-4 me-2" />
                    {T.submit}
                  </>
                )}
              </Button>

              {status === "error" && errorText && (
                <p className="text-sm text-accent text-center">{errorText}</p>
              )}

              {/* A way out for people who would rather chat than fill in a form */}
              {summary?.whatsappHref && (
                <p className="text-sm text-muted-foreground text-center">
                  {T.orWhatsapp}{" "}
                  <a
                    href={summary.whatsappHref}
                    data-contact-from="viewing_form"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent("whatsapp_click", { source: "viewing_form", listing_id: listing?.id ?? null })
                    }
                    className="inline-flex items-center gap-1 font-semibold text-primary underline decoration-whatsapp-ink/60 underline-offset-4 hover:decoration-whatsapp-ink"
                  >
                    <MessageCircle className="h-4 w-4 text-whatsapp-ink" aria-hidden />
                    {T.sendWhatsapp}
                  </a>
                </p>
              )}

              <p className="text-xs text-muted-foreground text-center leading-relaxed">
                {T.consent}
              </p>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
