import type { ReactNode } from "react";
import { useLocation } from "wouter";
import { DirectionProvider } from "@radix-ui/react-direction";
import { LANG_INFO, langOfPath } from "@/lib/i18n";
import { isIntl } from "@/lib/intl";
import { ensureIntl } from "@/lib/intl/load";

/**
 * Tells every Radix component (dropdowns, menus, tabs, sliders…) the page's
 * reading direction (14 Dec). Without it Radix defaults to left-to-right and
 * stamps dir="ltr" on its own elements, so Arabic dropdowns showed their text
 * on the left and the arrow on the right even on RTL pages.
 *
 * Also waits for the Chinese / Turkish text file on an in-app move into those
 * pages (it isn't in the main script); main.tsx has a <Suspense> above this.
 */
export function DirectionRoot({ children }: { children: ReactNode }) {
  const [path] = useLocation();
  const lang = langOfPath(path);
  if (isIntl(lang)) {
    const loading = ensureIntl(lang);
    if (loading) throw loading;
  }
  return <DirectionProvider dir={LANG_INFO[lang].dir}>{children}</DirectionProvider>;
}
