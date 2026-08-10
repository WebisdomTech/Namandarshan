import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { initializeNativeApp } from "./services/native";

// Initialize native Capacitor plugins (Status bar, Splash screen)
initializeNativeApp();

const rootElement = document.getElementById("root")!;
const AppProvider = <App />;

if (rootElement.hasChildNodes()) {
  hydrateRoot(rootElement, AppProvider);
} else {
  createRoot(rootElement).render(AppProvider);
}