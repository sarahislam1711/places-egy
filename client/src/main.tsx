import { Suspense } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { DirectionRoot } from "./components/DirectionRoot";
import { langOfPath } from "./lib/i18n";
import { isIntl } from "./lib/intl";
import { ensureIntl } from "./lib/intl/load";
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
const lang = langOfPath(window.location.pathname);
const loading = isIntl(lang) ? ensureIntl(lang) : null;
if (loading) loading.then(start, start);
else start();
