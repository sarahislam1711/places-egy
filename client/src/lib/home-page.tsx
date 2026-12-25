import { lazy, type ComponentType } from "react";

// The homepage as its own chunk. main.tsx calls loadHome() before the first
// render when the visit starts on a homepage, so it draws straight away with no
// loading screen; arriving from another page goes through React.lazy like every
// other route.
let Loaded: ComponentType | null = null;

const importHome = () => import("@/pages/home");

export const isHomePath = (path: string) => /^\/(ar|zh|tr)?\/?$/.test(path);

export function loadHome(): Promise<void> {
  return importHome().then((m) => {
    Loaded = m.default;
  });
}

const LazyHome = lazy(importHome);

export function HomePage() {
  return Loaded ? <Loaded /> : <LazyHome />;
}
