import { useEffect, useRef, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { ArrowReveal } from "@/components/ui/arrow-reveal";
import type { ConciergeForm } from "@/components/magnets/ConciergeForm";
import { trackEvent } from "@/lib/analytics";
import { pageLanguage } from "@/lib/detect-language";
import { useLocation } from "wouter";
import {
  conciergeAllowed,
  isCookieBannerOnScreen,
  isReportOnScreen,
  onPopupChange,
  setConciergeOnScreen,
} from "@/lib/magnet-coord";
import { useHeroCovering, useHeroLogoBig } from "@/lib/hero-logo";

// Concierge widget — a friendly bottom-LEFT chat-bubble prompt asking
// visitors what they're looking for. Positioned opposite the PDF market-
// report magnet (bottom-right) so they don't visually compete.
//
// Design goals (from user brief):
//   - Obvious + clear, not salesy or invasive
//   - Warm concierge voice, not "SIGN UP NOW"
//   - Doesn't block the page; user can ignore it entirely
//   - Only surfaces after 20s (gives them time to browse first — signals
//     "we noticed you're interested" rather than "PLEASE FILL THIS OUT")
//   - Session-only dismiss (X → hidden this tab). Come back tomorrow → visible.
//   - Permanent suppression only on successful submission.
//
// Fires:
//   - concierge_shown       — first paint (post-delay, not-suppressed)
//   - concierge_open        — user clicks the bubble → form expands
//   - concierge_dismiss     — user clicks X on the bubble OR expanded card
//   - concierge_intent      — user picks buy/rent/browsing/other
//   - concierge_submitted   — form POST returns 200

const DISMISS_KEY = "concierge_widget_dismissed_this_session";
const SUBMITTED_KEY = "concierge_widget_submitted_at";
// Mobile visitors see the concierge immediately on landing — small enough
// that it doesn't compete with the hero, but present from the start so
// the "we can help" moment is up-front. Desktop keeps the 3s soft entrance.
const SHOW_AFTER_MS_DESKTOP = 3_000;
const SHOW_AFTER_MS_MOBILE = 0;
function computeShowAfterMs(): number {
  if (typeof window === "undefined") return SHOW_AFTER_MS_DESKTOP;
  return window.matchMedia("(max-width: 767px)").matches
    ? SHOW_AFTER_MS_MOBILE
    : SHOW_AFTER_MS_DESKTOP;
}

type Lang = "en" | "ar";

const COPY = {
  en: {
    bubblePrompt: "Looking for an office?",
    bubbleSub: "We'll shortlist the right ones for you",
    close: "Close",
  },
  ar: {
    bubblePrompt: "تبحث عن مكتب إداري؟",
    bubbleSub: "نرشح لك المكاتب المناسبة",
    close: "إغلاق",
  },
} as const;

// The form card is downloaded when the bubble is first touched.
const loadForm = () => import("@/components/magnets/ConciergeForm").then((m) => m.ConciergeForm);
const warmUp = () => void loadForm().catch(() => {});

function isSuppressed(): boolean {
  try {
    if (localStorage.getItem(SUBMITTED_KEY)) return true;
    if (sessionStorage.getItem(DISMISS_KEY)) return true;
    return false;
  } catch {
    return false;
  }
}

export function ConciergeWidget() {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const [Form, setForm] = useState<typeof ConciergeForm | null>(null);
  // Homepage on desktop: it would sit on the hero (its buttons and intro
  // line), so it waits until you've scrolled into the page. Phones keep it
  // (bottom corner, clear of the wordmark).
  const heroLogoBig = useHeroLogoBig();
  const heroCovering = useHeroCovering();
  const heroBusy = heroLogoBig || heroCovering;

  // Shown only on pages the rules in magnet-coord give it, and never while the
  // market report popup is on screen. Leaving for a research page hides it
  // (typed answers are kept); coming back shows it again straight away.
  const [location] = useLocation();
  const allowed = conciergeAllowed(location);
  // Wording follows the page: Arabic on /ar pages, English elsewhere.
  const lang: Lang = pageLanguage(location);
  const shownRef = useRef(false);
  useEffect(() => {
    if (!allowed || isSuppressed()) {
      setVisible(false);
      setConciergeOnScreen(false);
      return;
    }
    if (shownRef.current) {
      setVisible(true);
      setConciergeOnScreen(true);
      return;
    }
    let unsubscribe = () => {};
    const show = () => {
      if (isReportOnScreen() || isCookieBannerOnScreen()) {
        unsubscribe = onPopupChange(() => {
          if (isReportOnScreen() || isCookieBannerOnScreen()) return;
          unsubscribe();
          show();
        });
        return;
      }
      shownRef.current = true;
      setMounted(true);
      setConciergeOnScreen(true);
      requestAnimationFrame(() => setVisible(true));
      trackEvent("concierge_shown", {});
    };
    const t = setTimeout(show, computeShowAfterMs());
    return () => {
      clearTimeout(t);
      unsubscribe();
    };
  }, [allowed]);

  useEffect(() => () => setConciergeOnScreen(false), []);

  const t = COPY[lang];
  const isRtl = lang === "ar";

  const dismiss = () => {
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore — worst case they see it again next tab
    }
    // Frees the report popup to appear 15s from now (homepage).
    setConciergeOnScreen(false);
    trackEvent("concierge_dismiss", { expanded });
    setVisible(false);
    setTimeout(() => {
      setMounted(false);
      setExpanded(false);
    }, 400);
  };

  const openForm = () => {
    trackEvent("concierge_open", {});
    if (Form) return setExpanded(true);
    loadForm().then(
      (F) => {
        setForm(() => F);
        setExpanded(true);
      },
      // Couldn't download (offline): the bubble stays, ready for another tap.
      () => {},
    );
  };

  const markSubmitted = () => {
    try {
      localStorage.setItem(SUBMITTED_KEY, String(Date.now()));
    } catch {
      // ignore
    }
  };

  if (!mounted) return null;

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      // Phones: small pill bottom-left, just above the Browse/WhatsApp bar,
      // so it never sits on the headline or breadcrumb (it used to be
      // pinned under the navbar). Book-a-Meeting is desktop-only, and the
      // PDF magnet never shows at the same time (magnet-coord).
      // Desktop: bottom corner too (4 Dec), sliding up on entry. It used to
      // sit top-right under the navbar, where it covered filters, search
      // bars and page headings.
      className={`fixed bottom-[calc(var(--bottom-bar-offset,4.5rem)+env(safe-area-inset-bottom))] md:bottom-6 ${
        // Corner where lines end, not where they start (right in English,
        // left in Arabic), on phones and desktop, so it covers less text.
        isRtl ? "left-4 md:left-6 md:right-auto" : "right-4 md:left-auto md:right-6"
      } z-40 max-w-[calc(100vw-2rem)] transition duration-400 ease-out ${
        visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0 pointer-events-none"
      } ${heroBusy && !expanded ? "md:translate-y-8 md:opacity-0 md:pointer-events-none" : ""}`}
    >
      {expanded && Form ? (
        <Form lang={lang} onDismiss={dismiss} onSubmitted={markSubmitted} />
      ) : (
        // ── Collapsed bubble ──────────────────────────────────────────
        // 3 Dec redesign: a slim cream pill (brand background colour: stands out on
        // the dark hero without stark white) with a real advisor's photo (no
        // "online" dot: replies aren't live), instead of a big white card with a pulsing
        // red circle. Phones (4 Dec): just a round advisor photo with a small red
        // chat badge, like a chat launcher; the wide red pill sat on content.
        <button
          type="button"
          onClick={openForm}
          onPointerEnter={warmUp}
          onTouchStart={warmUp}
          onFocus={warmUp}
          aria-label={isRtl ? "نساعدك؟" : "How can we help?"}
          // concierge-nudge: a slow zoom in and out to catch the eye (4 Dec);
          // pauses on hover, off for reduced motion (index.css).
          className="concierge-nudge group relative flex items-center md:gap-3 rounded-full md:bg-background text-primary md:shadow-[0_18px_44px_-14px_rgba(17,17,17,0.45)] md:ring-1 md:ring-primary/10 md:ps-1.5 md:pe-2.5 md:py-1.5 transition duration-300 md:hover:ring-accent/50"
        >
          {/* Phones: round advisor photo + small red chat badge */}
          <span className="md:hidden relative block h-13 w-13 shrink-0">
            <img
              src="/images/optimized/advisors/ahmed-eslam.jpg"
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="h-full w-full rounded-full object-cover ring-[3px] ring-white bg-[#2a2826] shadow-[0_10px_28px_-8px_rgba(17,17,17,0.55)]"
            />
            <span className="absolute -top-0.5 -end-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-white ring-2 ring-white" aria-hidden="true">
              <MessageCircle className="h-3 w-3" />
            </span>
          </span>
          {/* Desktop: one of the PLACES advisors */}
          <span className="relative hidden md:block h-11 w-11 shrink-0">
            {/* Full-length portrait: zoomed in on the face for the small circle. */}
            <span className="block h-full w-full overflow-hidden rounded-full ring-2 ring-white bg-[#2a2826]">
              <img
                src="/images/optimized/why-places/Ahmed Eslam.JPG"
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="h-full w-full object-cover object-[50%_0%] scale-[1.9] origin-[50%_4%]"
              />
            </span>
          </span>

          <span className={`hidden md:block min-w-0 ${isRtl ? "text-right" : "text-left"}`}>
            <span className="block text-[15px] font-semibold leading-tight text-primary">{t.bubblePrompt}</span>
            <span className="mt-0.5 block text-xs leading-tight text-primary/60">{t.bubbleSub}</span>
          </span>

          <span className="hidden md:flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-white transition-transform duration-300" aria-hidden="true">
            <ArrowReveal className="h-4 w-4" />
          </span>

          {/* Close: a quiet × inside the pill, after the arrow (desktop).
              3 Dec: a white circle on the corner looked broken and got cut
              off at the screen edge. */}
          <span
            role="button"
            tabIndex={0}
            aria-label={t.close}
            onClick={(e) => {
              e.stopPropagation();
              dismiss();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.stopPropagation();
                dismiss();
              }
            }}
            className="hidden md:flex h-8 w-6 shrink-0 items-center justify-center rounded-full text-primary/40 transition-colors hover:text-primary cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </span>
        </button>
      )}
    </div>
  );
}
