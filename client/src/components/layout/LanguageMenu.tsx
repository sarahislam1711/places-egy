import type { ComponentProps, ReactNode } from "react";
import { Link } from "wouter";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { LANG_INFO, type Lang } from "@/lib/i18n";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

type Item = { lang: Lang; label: string; flag: ReactNode; href: string; here: boolean; onPick: () => void };

/** The language list behind the globe/flag button. Loaded by LanguagePicker.tsx on desktop only. */
export function LanguageMenu({ trigger, items }: { trigger: ComponentProps<typeof DropdownMenuTrigger>; items: Item[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger {...trigger} />
      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-48 rounded-2xl border-0 bg-background p-1.5 text-primary shadow-[0_18px_44px_-14px_rgba(17,17,17,0.45)] ring-1 ring-primary/10"
      >
        {items.map((o) => (
          <DropdownMenuItem key={o.lang} asChild className="rounded-xl px-3 py-2.5 gap-3 focus:bg-surface focus:text-primary">
            <Link
              href={o.href}
              hrefLang={LANG_INFO[o.lang].hreflang}
              lang={LANG_INFO[o.lang].htmlLang}
              aria-current={o.here ? "true" : undefined}
              onClick={o.onPick}
              className={cn("cursor-pointer", o.here && "bg-surface")}
            >
              {o.flag}
              <span className={cn("flex-1 text-[15px]", o.here ? "font-semibold" : "font-medium")}>{o.label}</span>
              {o.here && <Check className="h-4 w-4 text-accent" aria-hidden />}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
