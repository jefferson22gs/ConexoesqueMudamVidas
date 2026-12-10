"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

interface PwaContextValue {
  canInstall: boolean;
  promptInstall: () => Promise<"accepted" | "dismissed" | "unavailable">;
  openIosInstallGuide: () => void;
  isStandalone: boolean;
  isIosSafari: boolean;
  isOffline: boolean;
  updateReady: boolean;
  applyUpdate: () => void;
}

const PwaContext = createContext<PwaContextValue | null>(null);

function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOfflineSnapshot() {
  return !navigator.onLine;
}

function getServerFalse() {
  return false;
}

function subscribeStandalone(callback: () => void) {
  const mq = window.matchMedia("(display-mode: standalone)");
  mq.addEventListener("change", callback);
  window.addEventListener("appinstalled", callback);
  return () => {
    mq.removeEventListener("change", callback);
    window.removeEventListener("appinstalled", callback);
  };
}

function getStandaloneSnapshot() {
  const nav = navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
}

function subscribeNoop() {
  return () => {};
}

function getIosSafariSnapshot() {
  const ua = navigator.userAgent || "";
  const isIosDevice =
    /iPad|iPhone|iPod/i.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (!isIosDevice) return false;
  const isSafariEngine =
    /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
  return isSafariEngine;
}

/**
 * Provedor global da PWA:
 * - Registra /sw.js apenas em produção e fora de /admin
 * - Detecta atualização aguardando ativação e exibe faixa discreta controlada pelo usuário
 * - Gerencia `beforeinstallprompt`, modo standalone, diálogo de instalação no iOS Safari e status offline
 * - Nunca solicita notificações nem dispara instalação automática no carregamento
 */
export function PwaProvider({ children }: { children: React.ReactNode }) {
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const waitingWorkerRef = useRef<ServiceWorker | null>(null);
  const updateRequestedRef = useRef(false);
  const reloadingRef = useRef(false);
  const iosDialogRef = useRef<HTMLDialogElement>(null);
  const iosDialogTitleId = useId();

  const [canInstall, setCanInstall] = useState(false);
  const [installedNow, setInstalledNow] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);
  const [updateDismissed, setUpdateDismissed] = useState(false);

  const isOffline = useSyncExternalStore(
    subscribeOnline,
    getOfflineSnapshot,
    getServerFalse
  );
  const detectedStandalone = useSyncExternalStore(
    subscribeStandalone,
    getStandaloneSnapshot,
    getServerFalse
  );
  const isIosSafari = useSyncExternalStore(
    subscribeNoop,
    getIosSafariSnapshot,
    getServerFalse
  );

  const isStandalone = detectedStandalone || installedNow;

  // Fallback de light-dismiss para o diálogo iOS em navegadores sem `closedby="any"` (Safari)
  useEffect(() => {
    const dialog = iosDialogRef.current;
    if (!dialog) return;
    if ("closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (event: PointerEvent) => {
      pressedOutside = isOutside(event);
    };
    const onPointerUp = (event: PointerEvent) => {
      if (pressedOutside && isOutside(event) && dialog.open) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [isIosSafari]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      deferredPromptRef.current = event as BeforeInstallPromptEvent;
      setCanInstall(true);
    };

    const onAppInstalled = () => {
      deferredPromptRef.current = null;
      setCanInstall(false);
      setInstalledNow(true);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      window.location.pathname.startsWith("/admin")
    ) {
      return;
    }

    let cancelled = false;
    let registrationRef: ServiceWorkerRegistration | null = null;
    let onUpdateFound: (() => void) | null = null;

    const handleWaiting = (worker: ServiceWorker | null) => {
      if (cancelled || !worker) return;
      waitingWorkerRef.current = worker;
      setUpdateReady(true);
      setUpdateDismissed(false);
    };

    const onControllerChange = () => {
      if (!updateRequestedRef.current || reloadingRef.current) return;
      reloadingRef.current = true;
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener(
      "controllerchange",
      onControllerChange
    );

    const registerSw = () => {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .then((registration) => {
          if (cancelled) return;
          registrationRef = registration;

          if (registration.waiting && navigator.serviceWorker.controller) {
            handleWaiting(registration.waiting);
          }

          onUpdateFound = () => {
            const installing = registration.installing;
            if (!installing) return;
            installing.addEventListener("statechange", () => {
              if (
                installing.state === "installed" &&
                navigator.serviceWorker.controller
              ) {
                handleWaiting(registration.waiting ?? installing);
              }
            });
          };

          registration.addEventListener("updatefound", onUpdateFound);
        })
        .catch(() => {
          // Aprimoramento progressivo: o site segue funcionando integralmente sem SW
        });
    };

    if (document.readyState === "complete") {
      registerSw();
    } else {
      window.addEventListener("load", registerSw, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", registerSw);
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        onControllerChange
      );
      if (registrationRef && onUpdateFound) {
        registrationRef.removeEventListener("updatefound", onUpdateFound);
      }
    };
  }, []);

  const promptInstall = useCallback(async () => {
    const promptEvent = deferredPromptRef.current;
    if (!promptEvent) return "unavailable" as const;

    deferredPromptRef.current = null;
    setCanInstall(false);

    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      if (outcome === "accepted") {
        setInstalledNow(true);
      }
      return outcome;
    } catch {
      return "dismissed" as const;
    }
  }, []);

  const openIosInstallGuide = useCallback(() => {
    const dialog = iosDialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  const applyUpdate = useCallback(() => {
    const waiting = waitingWorkerRef.current;
    if (!waiting) return;
    updateRequestedRef.current = true;
    waiting.postMessage({ type: "SKIP_WAITING" });
  }, []);

  const value = useMemo<PwaContextValue>(
    () => ({
      canInstall: canInstall && !isStandalone,
      promptInstall,
      openIosInstallGuide,
      isStandalone,
      isIosSafari,
      isOffline,
      updateReady,
      applyUpdate,
    }),
    [
      canInstall,
      isStandalone,
      promptInstall,
      openIosInstallGuide,
      isIosSafari,
      isOffline,
      updateReady,
      applyUpdate,
    ]
  );

  const showUpdateBar = updateReady && !updateDismissed;

  return (
    <PwaContext.Provider value={value}>
      {children}

      {/* Região fixa discreta para avisos de conectividade e atualização da PWA */}
      <div
        role="region"
        aria-label="Avisos do aplicativo"
        className="pwa-status-stack pointer-events-none fixed inset-x-0 z-50 flex flex-col items-center gap-2.5"
      >
        {showUpdateBar ? (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-auto flex w-full max-w-[460px] flex-wrap items-center justify-between gap-3 rounded-[12px] border border-ink bg-surface px-4 py-3 text-sm text-ink shadow-[0_14px_30px_-14px_rgba(26,24,22,0.4)]"
          >
            <p className="font-medium text-ink">Nova versão disponível.</p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={applyUpdate}
                className="btn-primary min-h-[38px] px-3.5 py-1.5 text-xs"
              >
                Atualizar agora
              </button>
              <button
                type="button"
                onClick={() => setUpdateDismissed(true)}
                aria-label="Dispensar aviso de atualização"
                className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-border-subtle bg-canvas px-2.5 text-xs font-medium text-muted transition-colors hover:border-ink hover:text-ink"
              >
                Depois
              </button>
            </div>
          </div>
        ) : null}

        {isOffline ? (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-auto inline-flex max-w-full items-center gap-2 rounded-full border border-gold bg-surface/95 px-4 py-2 text-center text-xs font-medium text-ink shadow-[0_10px_24px_-12px_rgba(26,24,22,0.35)] backdrop-blur-sm sm:text-sm"
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-gold-deep"
              aria-hidden="true"
            />
            <span>
              Você está sem conexão. Algumas páginas podem estar desatualizadas.
            </span>
          </div>
        ) : null}
      </div>

      {/* Diálogo nativo de instruções para instalar via Safari no iOS/iPadOS */}
      {isIosSafari && !isStandalone ? (
        <dialog
          ref={iosDialogRef}
          aria-labelledby={iosDialogTitleId}
          {...({ closedby: "any" } as Record<string, string>)}
          className="ios-install-dialog m-auto w-[min(92dvw,26rem)] rounded-[14px] border border-ink bg-surface p-0 text-ink shadow-[0_24px_50px_-20px_rgba(26,24,22,0.55)]"
        >
          <div className="p-6">
            <div className="flex items-start justify-between gap-4 border-b border-border-subtle pb-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-gold-deep uppercase">
                  Instalar no iPhone ou iPad
                </p>
                <h1
                  id={iosDialogTitleId}
                  className="mt-1 font-editorial text-2xl font-semibold text-ink"
                >
                  Adicionar à Tela de Início
                </h1>
              </div>

              <form method="dialog">
                <button
                  type="submit"
                  value="close"
                  aria-label="Fechar instruções de instalação"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-ink/25 bg-canvas text-ink transition-colors hover:bg-sand"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </form>
            </div>

            <ol className="mt-4 space-y-3 text-sm leading-relaxed text-ink-soft">
              <li className="flex gap-3">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sand text-xs font-semibold text-ink">
                  1
                </span>
                <span>
                  Toque no botão{" "}
                  <strong className="font-semibold text-ink">Compartilhar</strong>{" "}
                  na barra do Safari (ícone de quadrado com seta para cima).
                </span>
              </li>
              <li className="flex gap-3">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sand text-xs font-semibold text-ink">
                  2
                </span>
                <span>
                  Role as opções e toque em{" "}
                  <strong className="font-semibold text-ink">
                    Adicionar à Tela de Início
                  </strong>
                  .
                </span>
              </li>
              <li className="flex gap-3">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sand text-xs font-semibold text-ink">
                  3
                </span>
                <span>
                  Confirme tocando em{" "}
                  <strong className="font-semibold text-ink">Adicionar</strong>{" "}
                  para abrir em tela cheia como aplicativo.
                </span>
              </li>
            </ol>

            <form method="dialog" className="mt-6 flex justify-end">
              <button
                type="submit"
                value="ok"
                autoFocus
                className="btn-primary w-full sm:w-auto"
              >
                Entendi
              </button>
            </form>
          </div>
        </dialog>
      ) : null}
    </PwaContext.Provider>
  );
}

export function usePwa(): PwaContextValue {
  const ctx = useContext(PwaContext);
  if (!ctx) {
    throw new Error("usePwa deve ser usado dentro de PwaProvider.");
  }
  return ctx;
}
