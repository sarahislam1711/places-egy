// Browser only (14 Dec): fetch a language's text file the first time one of
// its pages is shown. main.tsx waits for it on a first visit to /zh or /tr;
// DirectionRoot suspends rendering on an in-app move into those pages.
import { INTL, registerIntl, type IntlLang } from "./index";

const pending: Partial<Record<IntlLang, Promise<void>>> = {};

const loaders: Record<IntlLang, () => Promise<void>> = {
  zh: () => import("./zh").then((m) => registerIntl("zh", m.ZH)),
  tr: () => import("./tr").then((m) => registerIntl("tr", m.TR)),
};

/** null when the text is already here, else a promise that resolves once it is. */
export function ensureIntl(lang: IntlLang): Promise<void> | null {
  if (INTL[lang]) return null;
  return (pending[lang] ??= loaders[lang]());
}
