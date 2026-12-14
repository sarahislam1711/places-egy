import { createRoot } from "react-dom/client";
import App from "./App";
import { DirectionRoot } from "./components/DirectionRoot";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <DirectionRoot>
    <App />
  </DirectionRoot>,
);
