import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";

import App from "@/App.tsx";

import "./index.css";

const SW_RELOAD_GUARD = "vinoljubac-sw-reload";

function reloadAfterUpdate() {
  const now = Date.now();
  try {
    const previous = Number(sessionStorage.getItem(SW_RELOAD_GUARD) || 0);
    if (now - previous < 10_000) return;
    sessionStorage.setItem(SW_RELOAD_GUARD, String(now));
  } catch {
    // sessionStorage can be blocked; still reload this once
  }
  window.location.reload();
}

registerSW({
  immediate: true,
  onNeedReload() {
    reloadAfterUpdate();
  },
  onRegisteredSW(_swUrl, registration) {
    if (!registration) return;

    let timer: number | undefined;

    const checkForUpdate = () => {
      if (document.visibilityState !== "visible") return;
      void registration.update();
    };

    const startTimer = () => {
      if (timer !== undefined) return;
      timer = window.setInterval(checkForUpdate, 30_000);
    };

    const stopTimer = () => {
      if (timer === undefined) return;
      window.clearInterval(timer);
      timer = undefined;
    };

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        checkForUpdate();
        startTimer();
      } else {
        stopTimer();
      }
    });

    window.addEventListener("online", checkForUpdate);

    if (document.visibilityState === "visible") {
      checkForUpdate();
      startTimer();
    }
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
