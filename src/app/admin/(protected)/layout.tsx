import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { requireAdminOrRedirect } from "@/lib/auth/require-admin";
import { signOutAdminAction } from "../actions";

export const metadata: Metadata = {
  title: {
    default: "Painel Administrativo",
    template: "%s | Painel — Conexões que Mudam Vidas",
  },
  robots: { index: false, follow: false },
};

const ADMIN_NAV = [
  { label: "Visão geral", href: "/admin" },
  { label: "Contatos recebidos", href: "/admin/contatos" },
  { label: "Identidade e canais", href: "/admin/identidade" },
  { label: "Textos e seções", href: "/admin/conteudos" },
  { label: "Livros", href: "/admin/livros" },
  { label: "Mentorias", href: "/admin/mentorias" },
  { label: "Palestras", href: "/admin/palestras" },
  { label: "Eventos e convidados", href: "/admin/eventos" },
  { label: "Projetos e coautoria", href: "/admin/projetos" },
  { label: "Biblioteca de mídia", href: "/admin/midia" },
  { label: "Guia rápido", href: "/admin/guia" },
];

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdminOrRedirect();

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <header className="border-b border-gold/55 bg-surface">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4">
            <BrandMark brandName="Conexões que Mudam Vidas" href="/admin" compact />
            <span className="rounded-full border border-gold bg-canvas px-3 py-0.5 text-xs font-semibold text-gold-deep">
              Painel
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="text-muted">{admin.email}</span>
            <Link href="/" className="btn-secondary min-h-[38px] px-3 py-1.5 text-xs">
              Ver site público
            </Link>
            <form action={signOutAdminAction}>
              <button
                type="submit"
                className="btn-primary min-h-[38px] px-3 py-1.5 text-xs"
              >
                Sair
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav
            aria-label="Menu administrativo"
            className="rounded-[12px] border border-border-subtle bg-surface p-3"
          >
            <ul className="space-y-1">
              {ADMIN_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex min-h-[42px] items-center rounded-lg px-3 text-sm font-medium text-ink transition-colors hover:bg-canvas hover:text-gold-deep"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <main id="conteudo-principal" className="lg:col-span-9">
          {children}
        </main>
      </div>
    </div>
  );
}
