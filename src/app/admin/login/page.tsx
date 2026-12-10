import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { getAdminSession } from "@/lib/auth/require-admin";
import { isSupabasePublicConfigured } from "@/lib/env";
import { signOutAdminAction } from "../actions";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Entrar no Painel Administrativo",
  robots: { index: false, follow: false },
};

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminLoginPage({ searchParams }: PageProps) {
  const query = await searchParams;
  const session = await getAdminSession();

  if (session.status === "authorized") {
    redirect("/admin");
  }

  const nextParam = typeof query.next === "string" ? query.next : "/admin";
  const erroParam = typeof query.erro === "string" ? query.erro : null;
  const configured = isSupabasePublicConfigured();

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-4 py-12">
      <div className="w-full max-w-md rounded-[14px] border border-ink bg-surface p-7 shadow-sm sm:p-9">
        <div className="mb-6 flex flex-col items-center text-center">
          <BrandMark brandName="Conexões que Mudam Vidas" compact />
          <h1 className="mt-4 font-editorial text-3xl font-semibold text-ink">
            Painel Administrativo
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Acesso restrito para edição de conteúdos e gestão de contatos.
          </p>
        </div>

        {!configured ? (
          <div className="space-y-4 rounded-[10px] border border-gold bg-canvas p-4 text-sm leading-relaxed text-ink">
            <p className="font-semibold">
              Ambiente administrativo aguardando conexão com o Supabase
            </p>
            <p className="text-muted">
              Para ativar a autenticação e a persistência real do painel, configure em{" "}
              <code className="rounded bg-surface px-1.5 py-0.5 text-xs">
                .env.local
              </code>
              :
            </p>
            <ul className="list-disc space-y-1 pl-5 text-xs text-ink">
              <li>
                <code>NEXT_PUBLIC_SUPABASE_URL</code>
              </li>
              <li>
                <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>
              </li>
              <li>
                <code>SUPABASE_SECRET_KEY</code>
              </li>
            </ul>
            <p className="text-xs text-muted">
              Não existe cadastro público de administradores nem senha fixa no código.
              Consulte o <code>README.md</code> para provisionar o primeiro acesso com
              segurança.
            </p>
          </div>
        ) : session.status === "forbidden" || erroParam === "sem_permissao" ? (
          <div className="space-y-4">
            <div
              role="alert"
              className="rounded-[10px] border border-danger/50 bg-[#FFF5F5] p-4 text-sm text-danger"
            >
              A conta autenticada ({session.email ?? "usuário atual"}) não possui
              permissão administrativa na tabela <code>admin_users</code>.
            </div>
            <form action={signOutAdminAction}>
              <button type="submit" className="btn-secondary w-full">
                Sair desta conta
              </button>
            </form>
          </div>
        ) : (
          <LoginForm nextPath={nextParam} />
        )}

        <div className="mt-6 border-t border-border-subtle pt-4 text-center">
          <Link
            href="/"
            className="text-sm font-medium text-gold-deep underline underline-offset-4 hover:text-ink"
          >
            Voltar ao site público
          </Link>
        </div>
      </div>
    </div>
  );
}
