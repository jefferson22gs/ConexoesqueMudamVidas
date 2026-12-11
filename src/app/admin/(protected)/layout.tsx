import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { requireAdminOrRedirect } from "@/lib/auth/require-admin";
import type { AdminRole } from "@/lib/types/domain";
import { signOutAdminAction } from "../actions";

export const metadata: Metadata = {
  title: {
    default: "Painel Administrativo",
    template: "%s | Painel — Conexão que Muda Vidas",
  },
  robots: { index: false, follow: false },
};

interface AdminNavItem {
  label: string;
  href: string;
  adminOnly?: boolean;
}

const ADMIN_NAV: AdminNavItem[] = [
  { label: "Visão geral", href: "/admin" },
  { label: "Identidade e manifesto", href: "/admin/identidade", adminOnly: true },
  { label: "Textos e seções", href: "/admin/conteudos" },
  { label: "Pilares", href: "/admin/pilares" },
  { label: "Frentes", href: "/admin/frentes" },
  { label: "Livros", href: "/admin/livros" },
  { label: "Mentorias", href: "/admin/mentorias" },
  { label: "Coautoria", href: "/admin/coautoria" },
  { label: "Projetos", href: "/admin/projetos" },
  { label: "Eventos", href: "/admin/eventos" },
  { label: "Palestras", href: "/admin/palestras" },
  { label: "Empreendedorismo", href: "/admin/oportunidades", adminOnly: true },
  { label: "Ações sociais", href: "/admin/acoes-sociais" },
  { label: "Parceiros", href: "/admin/parceiros", adminOnly: true },
  { label: "Interessados e contatos", href: "/admin/contatos", adminOnly: true },
  { label: "Plano estratégico", href: "/admin/plano", adminOnly: true },
  { label: "Mídias", href: "/admin/midia" },
  { label: "Auditoria", href: "/admin/auditoria", adminOnly: true },
  { label: "Guia", href: "/admin/guia" },
];

const ROLE_LABELS: Record<AdminRole, string> = {
  owner: "Admin principal",
  admin: "Administrador",
  editor: "Editor de conteúdo",
};

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdminOrRedirect();
  const isFullAdmin = admin.role === "owner" || admin.role === "admin";
  const visibleNav = ADMIN_NAV.filter((item) => !item.adminOnly || isFullAdmin);

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <header className="border-b border-gold/55 bg-surface">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandMark brandName="Conexão que Muda Vidas" href="/admin" compact />
            <span className="rounded-full border border-gold bg-canvas px-3 py-0.5 text-xs font-semibold text-gold-deep">
              {ROLE_LABELS[admin.role]}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="text-muted">{admin.email}</span>
            <Link
              href="/"
              className="btn-secondary min-h-[38px] px-3 py-1.5 text-xs"
            >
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
            <ul className="space-y-0.5">
              {visibleNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex min-h-[40px] items-center rounded-lg px-3 text-sm font-medium text-ink transition-colors hover:bg-canvas hover:text-gold-deep"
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
