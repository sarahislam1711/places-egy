import { Suspense } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { DirectionRoot } from "./components/DirectionRoot";
import { langOfPath } from "./lib/i18n";
import { isIntl } from "./lib/intl";
import { ensureIntl } from "./lib/intl/load";
import { isHomePath, loadHome } from "./lib/home-page";
import "./lib/visit-source"; // reads where the visit came from before anything changes the address
import "./index.css";

function start() {
  createRoot(document.getElementById("root")!).render(
    <Suspense fallback={null}>
      <DirectionRoot>
        <App />
      </DirectionRoot>
    </Suspense>,
  );
}

// First visit to a Chinese or Turkish page: fetch its text before the first
// render, so the server-rendered content stays on screen meanwhile (14 Dec).
// Same for the homepage's own chunk when the visit starts there.
const lang = langOfPath(window.location.pathname);
const loading = [isIntl(lang) ? ensureIntl(lang) : null, isHomePath(window.location.pathname) ? loadHome() : null].filter((p) => p !== null);
if (loading.length) Promise.all(loading).then(start, start);
else start();
