"use client";

import { usePwa } from "./PwaProvider";

interface InstallAppButtonProps {
  className?: string;
  onTrigger?: () => void;
}

/**
 * Botão discreto de instalação da PWA:
 * - Em Chromium/Android/Desktop com suporte a `beforeinstallprompt`, aciona o prompt nativo.
 * - Em iOS/iPadOS Safari (fora do modo standalone), abre o diálogo modal nativo
 *   com instruções para "Adicionar à Tela de Início".
 * - Oculta-se automaticamente quando já instalado/standalone ou em navegadores sem fluxo aplicável.
 */
export function InstallAppButton({
  className = "",
  onTrigger,
}: InstallAppButtonProps) {
  const {
    canInstall,
    promptInstall,
    openIosInstallGuide,
    isIosSafari,
    isStandalone,
  } = usePwa();

  if (isStandalone || (!canInstall && !isIosSafari)) {
    return null;
  }

  const handleClick = async () => {
    onTrigger?.();
    if (canInstall) {
      await promptInstall();
      return;
    }
    if (isIosSafari) {
      openIosInstallGuide();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      data-install-cta="true"
      className={`btn-secondary text-sm ${className}`.trim()}
    >
      <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 3v12m0 0l-4-4m4 4l4-4" />
        <path d="M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2" />
      </svg>
      <span>Instalar aplicativo</span>
    </button>
  );
}
