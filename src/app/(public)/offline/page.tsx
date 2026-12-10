import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sem conexão",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <section className="bg-canvas py-20">
      <div className="mx-auto max-w-xl px-4 text-center sm:px-6">
        <div className="rounded-[14px] border border-ink bg-surface p-8 sm:p-10">
          <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
            Modo offline
          </p>
          <h1 className="mt-3 font-editorial text-4xl font-semibold text-ink">
            Você está sem conexão no momento
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted">
            Algumas páginas visitadas recentemente podem continuar disponíveis, mas
            formulários de contato e links externos exigem conexão ativa com a internet
            para funcionar corretamente.
          </p>
          <div className="mt-7 flex justify-center">
            <Link href="/" className="btn-primary">
              Tentar voltar ao início
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
