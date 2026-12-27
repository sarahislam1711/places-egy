import { useState, type ComponentType, type MouseEvent, type ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";

export type RequirementsIntent = "rent" | "buy" | "invest" | "other";

export interface RequirementsFormConfig {
  /** Pre-selected answer to "Looking to…" (matches the page's service). */
  intent: RequirementsIntent;
  /** Shown in the lead's message so the team knows which page it came from. */
  pageName: string;
}

type DialogComponent = ComponentType<{
  config: RequirementsFormConfig;
  button: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formKey: number;
}>;
const loadDialog = () => import("@/components/RequirementsDialog").then((m) => m.default);
const warmUp = () => void loadDialog().catch(() => {});

/**
 * Wraps a button so it opens the requirements form (RequirementsDialog.tsx),
 * which is downloaded when the button is first touched. Renders a real link to
 * `fallbackHref` (/contact) so it still works without JavaScript and crawlers
 * still see the link; the click is intercepted to open the form instead, and
 * the link is followed if the form can't be downloaded.
 */
export function RequirementsTrigger({
  config,
  button,
  fallbackHref,
  children,
}: {
  config: RequirementsFormConfig;
  /** Where this button sits, saved with the lead (labels in lib/lead-labels.ts). */
  button: string;
  fallbackHref: string;
  children: ReactNode;
}) {
  const [Dialog, setDialog] = useState<DialogComponent | null>(null);
  const [open, setOpen] = useState(false);
  // Remount the form on every open so a sent form starts fresh next time.
  const [key, setKey] = useState(0);
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    trackEvent("requirements_form_open", { page: window.location.pathname });
    const show = () => {
      setKey((k) => k + 1);
      setOpen(true);
    };
    if (Dialog) return show();
    loadDialog().then(
      (D) => {
        setDialog(() => D);
        show();
      },
      () => window.location.assign(fallbackHref),
    );
  };
  return (
    <>
      <a href={fallbackHref} onClick={onClick} onPointerEnter={warmUp} onTouchStart={warmUp} onFocus={warmUp}>
        {children}
      </a>
      {Dialog && <Dialog config={config} button={button} open={open} onOpenChange={setOpen} formKey={key} />}
    </>
  );
}
