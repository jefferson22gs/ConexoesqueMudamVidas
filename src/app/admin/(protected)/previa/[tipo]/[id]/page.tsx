import Link from "next/link";
import { notFound } from "next/navigation";
import { BookCoverFrame } from "@/components/BookCoverFrame";
import { requireAdminOrRedirect } from "@/lib/auth/require-admin";
import { getSupabaseSecretKey } from "@/lib/env";
import { verifyPreviewToken } from "@/lib/security/urls";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  BookRecord,
  EventRecord,
  MentorshipRecord,
  ProjectRecord,
} from "@/lib/types/domain";

type PageProps = {
  params: Promise<{ tipo: string; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminProtectedPreviewPage({
  params,
  searchParams,
}: PageProps) {
  // Defesa dupla: sessão administrativa obrigatória + token HMAC assinado com expiração
  await requireAdminOrRedirect();

  const [{ tipo, id }, query] = await Promise.all([params, searchParams]);
  const token = typeof query.token === "string" ? query.token : "";
  const exp = typeof query.exp === "string" ? Number(query.exp) : 0;
  const secret = getSupabaseSecretKey();

  if (!secret || !verifyPreviewToken(tipo, id, exp, token, secret)) {
    notFound();
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) notFound();

  const tableMap: Record<string, "books" | "mentorships" | "events" | "projects"> = {
    book: "books",
    mentorship: "mentorships",
    event: "events",
    project: "projects",
  };
  const table = tableMap[tipo];
  if (!table) notFound();

  const { data } = await supabase.from(table).select("*").eq("id", id).maybeSingle();
  if (!data) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-gold bg-sand/70 p-4 text-sm">
        <p className="font-semibold text-ink">
          Prévia protegida (não indexável · visível apenas para administradores)
        </p>
        <Link href={`/admin/${tipo === "book" ? "livros" : tipo === "mentorship" ? "mentorias" : tipo === "event" ? "eventos" : "projetos"}`} className="btn-secondary min-h-[38px] px-3 py-1.5 text-xs">
          Voltar à edição
        </Link>
      </div>

      {tipo === "book" ? (
        <article className="grid grid-cols-1 gap-8 rounded-[14px] border border-ink bg-surface p-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <BookCoverFrame book={data as BookRecord} variant="frontal" />
          </div>
          <div className="md:col-span-8">
            <p className="text-xs font-semibold text-gold-deep uppercase">
              {(data as BookRecord).is_published ? "Publicado" : "Rascunho privado"}
            </p>
            <h1 className="mt-2 font-editorial text-4xl font-semibold text-ink">
              {(data as BookRecord).title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-ink-soft">
              {(data as BookRecord).full_description}
            </p>
          </div>
        </article>
      ) : null}

      {tipo === "mentorship" ? (
        <article className="rounded-[14px] border border-ink bg-surface p-8">
          <p className="text-xs font-semibold text-gold-deep uppercase">
            {(data as MentorshipRecord).is_published ? "Publicada" : "Rascunho privado"}
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-semibold text-ink">
            {(data as MentorshipRecord).title}
          </h1>
          <p className="mt-3 text-base text-ink-soft">
            {(data as MentorshipRecord).summary}
          </p>
          {(data as MentorshipRecord).body ? (
            <p className="mt-4 whitespace-pre-line text-sm text-muted">
              {(data as MentorshipRecord).body}
            </p>
          ) : null}
        </article>
      ) : null}

      {tipo === "event" ? (
        <article className="rounded-[14px] border border-ink bg-surface p-8">
          <p className="text-xs font-semibold text-gold-deep uppercase">
            {(data as EventRecord).is_published ? "Publicado" : "Rascunho privado"}
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-semibold text-ink">
            {(data as EventRecord).title}
          </h1>
          <p className="mt-3 text-base text-ink-soft">
            {(data as EventRecord).description}
          </p>
        </article>
      ) : null}

      {tipo === "project" ? (
        <article className="rounded-[14px] border border-ink bg-surface p-8">
          <p className="text-xs font-semibold text-gold-deep uppercase">
            {(data as ProjectRecord).is_published ? "Publicado" : "Rascunho privado"}
          </p>
          <h1 className="mt-2 font-editorial text-4xl font-semibold text-ink">
            {(data as ProjectRecord).title}
          </h1>
          <p className="mt-3 text-base text-ink-soft">
            {(data as ProjectRecord).summary}
          </p>
        </article>
      ) : null}
    </div>
  );
}
