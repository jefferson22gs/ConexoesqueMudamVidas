import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-canvas px-4 py-16 text-ink">
      <div className="max-w-lg rounded-[14px] border border-ink bg-surface p-8 text-center sm:p-10">
        <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
          Página não encontrada
        </p>
        <h1 className="mt-3 font-editorial text-4xl font-semibold text-ink">
          Este caminho não está disponível
        </h1>
        <p className="mt-3 text-base text-muted">
          O endereço pode ter sido movido ou o conteúdo ainda não foi publicado.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">
            Voltar à página inicial
          </Link>
          <Link href="/livros" className="btn-secondary">
            Ver livros
          </Link>
        </div>
      </div>
    </div>
  );
}
