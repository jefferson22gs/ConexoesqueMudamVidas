"use client";

import { useEffect } from "react";

/**
 * Registra o Service Worker leve de recursos públicos de forma discreta,
 * sem solicitar permissão de notificações nem exibir banners forçados de instalação.
 */
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      window.location.pathname.startsWith("/admin")
    ) {
      return;
    }

    const register = () => {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {
          // Falha silenciosa: a PWA é aprimoramento progressivo e o site funciona sem ela
        });
    };

    if (document.readyState === "complete") {
      register();
    } else {
      window.addEventListener("load", register, { once: true });
      return () => window.removeEventListener("load", register);
    }
  }, []);

  return null;
}
