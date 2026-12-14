import type { ReactNode } from "react";
import { useLocation } from "wouter";
import { DirectionProvider } from "@radix-ui/react-direction";
import { LANG_INFO, langOfPath } from "@/lib/i18n";

/**
 * Tells every Radix component (dropdowns, menus, tabs, sliders…) the page's
 * reading direction (14 Dec). Without it Radix defaults to left-to-right and
 * stamps dir="ltr" on its own elements, so Arabic dropdowns showed their text
 * on the left and the arrow on the right even on RTL pages.
 */
export function DirectionRoot({ children }: { children: ReactNode }) {
  const [path] = useLocation();
  return <DirectionProvider dir={LANG_INFO[langOfPath(path)].dir}>{children}</DirectionProvider>;
}
