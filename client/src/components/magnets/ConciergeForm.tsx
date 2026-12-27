import { useEffect, useRef, useState } from "react";
import { X, Check, Loader2, ChevronDown } from "lucide-react";
import { ArrowReveal } from "@/components/ui/arrow-reveal";
import { trackEvent } from "@/lib/analytics";
import { visitSource } from "@/lib/visit-source";

// The concierge's form card. ConciergeWidget.tsx downloads it when the bubble
// is first touched, so pages carry only the small bubble.

type Intent = "buy" | "rent" | "browsing" | "other";
type AreaRange = "under-100" | "100-300" | "300-500" | "500-plus";
type Lang = "en" | "ar";

const COPY = {
  en: {
    headline: "Hi 👋 How can we help?",
    sub: "Tell us what you're looking for and a PLACES advisor will reach out with the right options.",
    intentLabel: "What are you looking for?",
    intents: {
      buy: "Office to buy",
      rent: "Office to rent",
      browsing: "Just browsing",
      other: "Something else",
    } as Record<Intent, string>,
    nameLabel: "Your name",
    emailLabel: "Email",
    phoneLabel: "Phone",
    messagePlaceholder: "Tell us more (optional) — size, budget, timeline…",
    moreDetails: "Add more details (optional)",
    companyLabel: "Company",
    jobLabel: "Job title",
    areaLabel: "Area needed",
    areas: {
      "under-100": "Under 100 m²",
      "100-300": "100–300 m²",
      "300-500": "300–500 m²",
      "500-plus": "500+ m²",
    } as Record<AreaRange, string>,
    budgetLabel: "Budget range (EGP)",
    budgetFrom: "From",
    budgetTo: "To",
    submit: "Help me find the right office",
    submitting: "Sending…",
    success: "We got it — an advisor will reach out shortly.",
    close: "Close",
    validationEmail: "Please share your email so we can reach you.",
    validationPhone: "Please share your phone number.",
    validationName: "What's your name?",
    error: "Something went wrong — please try again.",
  },
  ar: {
    headline: "مرحبًا 👋 كيف يمكننا مساعدتك؟",
    sub: "أخبرنا بما تبحث عنه وسيتواصل معك مستشار PLACES بأفضل الخيارات المناسبة.",
    intentLabel: "عن ماذا تبحث؟",
    intents: {
      buy: "مكتب للشراء",
      rent: "مكتب للإيجار",
      browsing: "أتصفح فقط",
      other: "شيء آخر",
    } as Record<Intent, string>,
    nameLabel: "اسمك",
    emailLabel: "البريد الإلكتروني",
    phoneLabel: "الهاتف",
    messagePlaceholder: "أخبرنا بالمزيد (اختياري) — المساحة، الميزانية، الوقت…",
    moreDetails: "أضف المزيد من التفاصيل (اختياري)",
    companyLabel: "الشركة",
    jobLabel: "المسمى الوظيفي",
    areaLabel: "المساحة المطلوبة",
    areas: {
      "under-100": "أقل من 100 م²",
      "100-300": "100–300 م²",
      "300-500": "300–500 م²",
      "500-plus": "أكثر من 500 م²",
    } as Record<AreaRange, string>,
    budgetLabel: "نطاق الميزانية (جنيه)",
    budgetFrom: "من",
    budgetTo: "إلى",
    submit: "ساعدني في إيجاد المكتب المناسب",
    submitting: "جاري الإرسال…",
    success: "تم استلام طلبك — سيتواصل معك أحد مستشارينا قريبًا.",
    close: "إغلاق",
    validationEmail: "من فضلك شارك بريدك الإلكتروني حتى نتمكن من التواصل معك.",
    validationPhone: "من فضلك شارك رقم هاتفك.",
    validationName: "ما اسمك؟",
    error: "حدث خطأ ما — من فضلك حاول مرة أخرى.",
  },
} as const;

type Props = {
  lang: Lang;
  onDismiss: () => void;
  /** The request was sent: never show the concierge to this visitor again. */
  onSubmitted: () => void;
};

export function ConciergeForm({ lang, onDismiss, onSubmitted }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [intent, setIntent] = useState<Intent | null>(null);
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [areaRange, setAreaRange] = useState<AreaRange | null>(null);
  const [budgetFrom, setBudgetFrom] = useState("");
  const [budgetTo, setBudgetTo] = useState("");
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorText, setErrorText] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Focus the name field when the form opens, so keyboard users don't have to
  // tab through the whole widget to start typing.
  useEffect(() => {
    const t = setTimeout(() => nameInputRef.current?.focus(), 100);
    return () => clearTimeout(t);
  }, []);

  const t = COPY[lang];
  const isRtl = lang === "ar";

  const pickIntent = (i: Intent) => {
    setIntent(i);
    trackEvent("concierge_intent", { intent: i });
  };

  const submit = async () => {
    setErrorText(null);
    if (!name.trim()) {
      setErrorText(t.validationName);
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorText(t.validationEmail);
      return;
    }
    if (!phone.trim() || phone.trim().length < 4) {
      setErrorText(t.validationPhone);
      return;
    }
    if (!intent) {
      setErrorText(t.intentLabel);
      return;
    }
    const parsedFrom = budgetFrom ? Number(budgetFrom.replace(/[^\d]/g, "")) : NaN;
    const parsedTo = budgetTo ? Number(budgetTo.replace(/[^\d]/g, "")) : NaN;
    const payload = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      intent,
      message: message.trim() || undefined,
      company: company.trim() || undefined,
      job_title: jobTitle.trim() || undefined,
      area_range: areaRange ?? undefined,
      budget_from: Number.isFinite(parsedFrom) ? parsedFrom : undefined,
      budget_to: Number.isFinite(parsedTo) ? parsedTo : undefined,
      preferred_language: lang,
      page_url: typeof window !== "undefined" ? window.location.pathname : undefined,
      ...visitSource(),
    };
    setStatus("sending");
    try {
      const res = await fetch("/api/leads/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(String(res.status));
      onSubmitted();
      trackEvent("concierge_submitted", { intent });
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  // ── Expanded form card ──────────────────────────────────────────
  // Height is capped so the whole card never exceeds the viewport.
  // 100dvh - top offset (top-20 on mobile = 80px, +16px breathing
  // room) - a couple rem for below-card breathing = generous but
  // bounded. Card becomes a flex column: header + scrollable body
  // + sticky submit footer. Guarantees the CTA is always visible.
  return (
    <div
      // Phones: anchored above the bottom bar, so leave room for the
      // navbar (5rem) and the bar offset (4.5rem) plus breathing space.
      className="w-[min(24rem,calc(100vw-2rem))] max-h-[calc(100dvh-11rem)] md:max-h-[calc(100dvh-8rem)] bg-white rounded-2xl shadow-2xl border border-primary/10 overflow-hidden flex flex-col"
    >
      <div className="bg-primary px-5 py-4 relative shrink-0">
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t.close}
          className={`absolute top-3 ${isRtl ? "left-3" : "right-3"} text-white/60 hover:text-white transition-colors`}
        >
          <X className="w-5 h-5" />
        </button>
        <h3 className="text-base md:text-lg font-serif font-bold text-white leading-tight pr-6">
          {t.headline}
        </h3>
        <p className="text-xs text-white/70 mt-1 leading-snug">{t.sub}</p>
      </div>

      {status === "sent" ? (
        <div className="p-8 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 mb-3">
            <Check className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium text-primary">{t.success}</p>
        </div>
      ) : (
        <div className="p-5 pb-4 space-y-4 overflow-y-auto flex-1 min-h-0">
          {/* Intent picker — big obvious buttons */}
          <div>
            <label className="block text-xs font-medium text-primary mb-2">
              {t.intentLabel}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(t.intents) as Intent[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => pickIntent(key)}
                  className={`text-xs font-medium px-3 py-2 rounded-full border transition ${
                    intent === key
                      ? "bg-accent text-white border-accent"
                      : "bg-white text-primary border-border/60 hover:border-accent/60 hover:bg-accent/5"
                  }`}
                >
                  {t.intents[key]}
                </button>
              ))}
            </div>
          </div>

          {/* Name + Phone side-by-side (denser first row), Email full
              width below. Keeps the base form to 2 rows instead of 3. */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-primary mb-1">
                {t.nameLabel} <span className="text-accent">*</span>
              </label>
              <input
                ref={nameInputRef}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border/60 focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-primary mb-1">
                {t.phoneLabel} <span className="text-accent">*</span>
              </label>
              <input
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+20 100 …"
                className="w-full px-3 py-2 rounded-lg border border-border/60 focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none text-sm bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-primary mb-1">
              {t.emailLabel} <span className="text-accent">*</span>
            </label>
            <input
              type="email"
              inputMode="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3 py-2 rounded-lg border border-border/60 focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none text-sm bg-white"
            />
          </div>

          {intent === "other" && (
            <div>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t.messagePlaceholder}
                rows={2}
                className="w-full px-3 py-2 rounded-lg border border-border/60 focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none text-sm bg-white resize-none"
              />
            </div>
          )}

          {/* Optional qualifiers — progressively disclosed. Once the
              user has committed to filling out the form (name AND
              contact typed), we auto-reveal the extra qualifier
              fields. This surfaces them without punishing casual
              visitors who bounce after the first field. Users can
              also expand/collapse manually via the header. */}
          {(() => {
            const shouldAutoOpen =
              name.trim().length > 0 &&
              email.trim().length > 0 &&
              phone.trim().length > 0;
            const open = detailsOpen || shouldAutoOpen;
            return (
              <div className="border-t border-border/40 pt-3">
                <button
                  type="button"
                  onClick={() => setDetailsOpen((v) => !v)}
                  className="w-full flex items-center justify-between text-xs font-medium text-primary/80 hover:text-primary transition-colors"
                >
                  <span>{t.moreDetails}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`}
                  />
                </button>

                {open && (
                  <div className="mt-3 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-primary/80 mb-1">
                      {t.companyLabel}
                    </label>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-border/60 focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none text-sm bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-primary/80 mb-1">
                      {t.jobLabel}
                    </label>
                    <input
                      type="text"
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-border/60 focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none text-sm bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-primary/80 mb-1.5">
                    {t.areaLabel}
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(Object.keys(t.areas) as AreaRange[]).map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() =>
                          setAreaRange((cur) => (cur === key ? null : key))
                        }
                        className={`text-[11px] font-medium px-2.5 py-1.5 rounded-full border transition ${
                          areaRange === key
                            ? "bg-accent text-white border-accent"
                            : "bg-white text-primary border-border/60 hover:border-accent/60 hover:bg-accent/5"
                        }`}
                      >
                        {t.areas[key]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-primary/80 mb-1">
                    {t.budgetLabel}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={budgetFrom}
                      onChange={(e) =>
                        setBudgetFrom(e.target.value.replace(/[^\d,]/g, ""))
                      }
                      placeholder={t.budgetFrom}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-border/60 focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none text-sm bg-white"
                    />
                    <input
                      type="text"
                      inputMode="numeric"
                      value={budgetTo}
                      onChange={(e) =>
                        setBudgetTo(e.target.value.replace(/[^\d,]/g, ""))
                      }
                      placeholder={t.budgetTo}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-border/60 focus:border-accent focus:ring-2 focus:ring-accent/20 focus:outline-none text-sm bg-white"
                    />
                  </div>
                </div>
              </div>
                )}
              </div>
            );
          })()}

        </div>
      )}
      {/* Sticky footer — errors + submit button live OUTSIDE the
          scrollable body so the CTA is always visible on mobile even
          when the qualifier fields push the form taller than the
          viewport. Only rendered while the form is active (not on
          success), matches the previous behavior. */}
      {status !== "sent" && (
        <div className="shrink-0 border-t border-primary/5 bg-white px-5 py-3 space-y-2">
          {errorText && (
            <p className="text-xs text-accent">{errorText}</p>
          )}
          {status === "error" && (
            <p className="text-xs text-accent">{t.error}</p>
          )}
          <button
            type="button"
            onClick={submit}
            disabled={status === "sending"}
            className="group w-full inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent/90 text-white text-sm font-medium py-2.5 rounded-full transition-colors disabled:opacity-60"
          >
            {status === "sending" ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {t.submitting}
              </>
            ) : (
              <>
                {t.submit}
                <ArrowReveal className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
