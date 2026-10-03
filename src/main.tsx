import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { installApiSecurity } from "./utils/apiSecurity";

// Translate old /api names to /v1, strip retired headers, attach signed tokens (see utils/apiSecurity.ts).
installApiSecurity();
import { initializeNativeApp } from "./services/native";

// Initialize native Capacitor plugins (Status bar, Splash screen)
initializeNativeApp();

const rootElement = document.getElementById("root")!;
const AppProvider = <App />;

// Two different kinds of markup can already be inside #root before React boots:
//
//  1. SEO fallback markup — the static <main> stub in index.html and the
//     hand-written HTML that the edge middleware serves for darshan slugs.
//     It is written by hand, so it can never match React's output. Hydrating it
//     throws React #418 and forces a full client re-render anyway.
//  2. Real prerendered markup — produced by scripts/prerender.js from an actual
//     React render. That one hydrates cleanly.
//
// So: hydrate only case 2, and plain-render case 1 after clearing the stub.
const seoFallback = rootElement.querySelector("#seo-fallback");

if (seoFallback) {
  // Any inline <script> in the fallback (e.g. __INITIAL_TEMPLE_DATA__) has
  // already executed by now, so dropping the DOM is safe.
  rootElement.replaceChildren();
  createRoot(rootElement).render(AppProvider);
} else if (rootElement.hasChildNodes()) {
  hydrateRoot(rootElement, AppProvider, {
    // Hydration mismatches are recoverable — React re-renders on the client.
    // Keep them out of the console so they stop surfacing as uncaught errors
    // in Search Console / error monitoring, but keep them visible in dev.
    onRecoverableError: (error) => {
      if (import.meta.env.DEV) {
        console.warn("[hydration] recovered from:", error);
      }
    },
  });
} else {
  createRoot(rootElement).render(AppProvider);
}
