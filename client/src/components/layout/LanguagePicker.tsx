import { useEffect, useId, useState } from "react";
import { Link, useLocation } from "wouter";
import { ChevronDown, Globe } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { useLang } from "@/lib/ui-text";
import { cn } from "@/lib/utils";
import { LANG_INFO, englishPath, pathIn, pathInLang, type Lang } from "@/lib/i18n";
import type { LanguageMenu } from "@/components/layout/LanguageMenu";

// Language picker in the menu (29 Nov): a switch link on desktop, buttons in
// the phone menu. Picks the same page in the other language when it exists;
// otherwise the other language's home page (Arabic pages always have a twin).
// 14 Dec: Chinese and Turkish join, shown only on pages that exist in them.
// Flags are inline SVG: flag emoji show as "EG"/"GB" letters on Windows.

function FlagEG({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <rect width="30" height="20" fill="#fff" />
      <rect width="30" height="6.67" fill="#CE1126" />
      <rect y="13.33" width="30" height="6.67" fill="#000" />
      {/* The gold eagle, simplified (without it the flag reads as Yemen's). */}
      <path d="M15 7.4l1.6 1.1-.5 2.6H13.9l-.5-2.6z" fill="#C09300" />
      <rect x="13.6" y="11.3" width="2.8" height="0.9" rx="0.3" fill="#C09300" />
    </svg>
  );
}

function FlagGB({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <clipPath id={`gb-s-${id}`}>
        <path d="M0,0 v30 h60 v-30 z" />
      </clipPath>
      <clipPath id={`gb-t-${id}`}>
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <g clipPath={`url(#gb-s-${id})`}>
        <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#gb-t-${id})`} stroke="#C8102E" strokeWidth="4" />
        <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </svg>
  );
}

// Simplified flags for the phone menu (same reason as above: no flag emoji).
// `round`: a square crop for the round menu flags that keeps the symbols whole
// (a centred crop cut the Chinese stars and the Turkish crescent).
function FlagCN({ className, round }: FlagProps) {
  return (
    <svg viewBox={round ? "-0.5 0 17 17" : "0 0 30 20"} preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <rect width="30" height="20" fill="#DE2910" />
      <path d="M5 2.2l.95 2.9h3.05L6.53 6.9l.94 2.9L5 8l-2.47 1.8.94-2.9L1 5.1h3.05z" fill="#FFDE00" />
      <circle cx="10.5" cy="2.2" r="0.7" fill="#FFDE00" />
      <circle cx="12.2" cy="4.2" r="0.7" fill="#FFDE00" />
      <circle cx="12.2" cy="6.8" r="0.7" fill="#FFDE00" />
      <circle cx="10.5" cy="8.8" r="0.7" fill="#FFDE00" />
    </svg>
  );
}

function FlagTR({ className, round }: FlagProps) {
  return (
    <svg viewBox={round ? "4 0 20 20" : "0 0 30 20"} preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <rect width="30" height="20" fill="#E30A17" />
      <circle cx="11.5" cy="10" r="5" fill="#fff" />
      <circle cx="12.75" cy="10" r="4" fill="#E30A17" />
      <path d="M17.4 10l3.3-1.07-2.04 2.8V8.27l2.04 2.8z" fill="#fff" />
    </svg>
  );
}

type FlagProps = { className?: string; round?: boolean };

const OPTIONS: Array<{ lang: Lang; label: string; short: string; Flag: (p: FlagProps) => React.JSX.Element }> = [
  { lang: "en", label: "English", short: "EN", Flag: FlagGB },
  { lang: "ar", label: "العربية", short: "ع", Flag: FlagEG },
  { lang: "zh", label: "中文", short: "中", Flag: FlagCN },
  { lang: "tr", label: "Türkçe", short: "TR", Flag: FlagTR },
];

const flagClass = "h-3.5 w-5 shrink-0 rounded-[2px] ring-1 ring-black/10 object-cover";

/**
 * The languages offered on this page: the current one plus every language
 * this same page is live in. English and Arabic are always offered (a page
 * with no Arabic twin links to the Arabic home page, as before); Chinese and
 * Turkish only appear on pages that exist in them.
 */
function useTargets() {
  const [location] = useLocation();
  const { lang, twin } = useLang();
  const path = location.split(/[?#]/)[0];
  const hrefFor = (to: Lang): string => {
    if (to === lang) return location;
    const same = pathInLang(path, to);
    // English/Arabic pair: unchanged behaviour (same page, else that language's home).
    if (to === "ar") return same ?? "/ar";
    if (to === "en") return lang === "ar" ? twin ?? "/" : englishPath(path);
    return same ?? pathIn("/", to);
  };
  const options = OPTIONS.filter((o) => o.lang === lang || o.lang === "en" || o.lang === "ar" || pathInLang(path, o.lang) !== null);
  const pick = (to: Lang) => {
    if (to !== lang) trackEvent("language_switch", { to, from_path: location, same_page: pathInLang(path, to) !== null });
  };
  return { lang, hrefFor, pick, options };
}

/**
 * The dropdown's code, downloaded only where the picker is visible (lg and up)
 * and has a list to show. Phones use the buttons in the phone menu instead.
 */
function useLanguageMenu(needed: boolean) {
  const [Menu, setMenu] = useState<typeof LanguageMenu | null>(null);
  useEffect(() => {
    if (!needed || Menu) return;
    const mql = window.matchMedia("(min-width: 1024px)");
    let live = true;
    const load = () => {
      if (!mql.matches) return;
      import("@/components/layout/LanguageMenu").then(
        (m) => live && setMenu(() => m.LanguageMenu),
        () => {},
      );
    };
    load();
    mql.addEventListener("change", load);
    return () => {
      live = false;
      mql.removeEventListener("change", load);
    };
  }, [needed, Menu]);
  return Menu;
}

const desktopClass =
  "inline-flex items-center gap-1.5 rounded-md px-3 h-9 text-sm font-medium text-white/85 hover:text-accent hover:bg-white/10 group-data-[tone=light]/nav:text-primary/80 group-data-[tone=light]/nav:hover:text-accent group-data-[tone=light]/nav:hover:bg-primary/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

/**
 * Desktop (30 Nov): one click to the other language, with a globe icon:
 * "English" on Arabic pages, "العربية" on English pages. Replaced the flag
 * dropdown (two clicks, and flags stand for countries, not languages).
 * 14 Dec: when the page exists in more than two languages, the globe opens a
 * short list of the others instead.
 */
export function LanguagePicker({ className }: { className?: string }) {
  const { lang, hrefFor, pick, options } = useTargets();
  const others = options.filter((o) => o.lang !== lang);
  const Menu = useLanguageMenu(others.length > 1);
  if (others.length === 1) {
    const other = others[0];
    return (
      <Link href={hrefFor(other.lang)} hrefLang={LANG_INFO[other.lang].hreflang} lang={LANG_INFO[other.lang].htmlLang} onClick={() => pick(other.lang)} className={cn(desktopClass, className)}>
        <Globe className="h-4 w-4 opacity-80" aria-hidden />
        <span>{other.label}</span>
      </Link>
    );
  }
  const current = options.find((o) => o.lang === lang)!;
  // 14 Dec (user: flags). Closed: the current language's flag, round, with a
  // small arrow. Open: a beige panel (the page colour, it floats so it may
  // carry a shadow), one row per language, round flag + the name in its own
  // script, current one ticked. Names stay because a flag is a country, not a
  // language. Row hover is a soft surface tint, not the red accent.
  const trigger = {
    className: cn(desktopClass, "group/lang gap-1 px-2.5", className),
    "aria-label": `Language: ${current.label}`,
    title: current.label,
    children: (
      <>
        <RoundFlag Flag={current.Flag} className="h-[18px] w-[18px]" />
        <ChevronDown className="h-3.5 w-3.5 opacity-70 transition-transform duration-200 group-data-[state=open]/lang:rotate-180" aria-hidden />
      </>
    ),
  };
  // Same button until the menu's code arrives (desktop only, see useLanguageMenu).
  if (!Menu) return <button type="button" aria-haspopup="menu" aria-expanded={false} data-state="closed" {...trigger} />;
  return (
    <Menu
      trigger={trigger}
      items={options.map((o) => ({
        lang: o.lang,
        label: o.label,
        flag: <RoundFlag Flag={o.Flag} className="h-6 w-6" />,
        href: hrefFor(o.lang),
        here: o.lang === lang,
        onPick: () => pick(o.lang),
      }))}
    />
  );
}

/** A flag cropped into a circle (the item styles size direct <svg> children, so it is wrapped). */
function RoundFlag({ Flag, className }: { Flag: (p: FlagProps) => React.JSX.Element; className?: string }) {
  return (
    <span className={cn("relative inline-block shrink-0 overflow-hidden rounded-full ring-1 ring-black/10", className)}>
      <Flag round className="absolute inset-0 h-full w-full" />
    </span>
  );
}

/** Phone menu: the languages side by side (two per row), current one highlighted. */
export function LanguagePickerInline({ onPick }: { onPick?: () => void }) {
  const { lang, hrefFor, pick, options } = useTargets();
  return (
    <div className="grid grid-cols-2 gap-2 py-2" role="group" aria-label={lang === "ar" ? "اللغة" : "Language"}>
      {options.map((o) => (
        <Link
          key={o.lang}
          href={hrefFor(o.lang)}
          hrefLang={LANG_INFO[o.lang].hreflang}
          lang={LANG_INFO[o.lang].htmlLang}
          aria-current={o.lang === lang ? "true" : undefined}
          onClick={() => {
            pick(o.lang);
            onPick?.();
          }}
          className={cn(
            "flex items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-medium transition-colors",
            o.lang === lang ? "border-accent/60 bg-white/10 text-white" : "border-white/15 text-white/75 hover:text-white hover:bg-white/5",
          )}
        >
          <o.Flag className={flagClass} />
          {o.label}
        </Link>
      ))}
    </div>
  );
}
