import Link from "next/link";
import { requireAdminOrRedirect } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  INQUIRY_CATEGORY_LABELS,
  INQUIRY_STATUS_LABELS,
  type EditorialNoteRecord,
  type InquiryRecord,
} from "@/lib/types/domain";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminOverviewPage({ searchParams }: PageProps) {
  const [query, admin, supabase] = await Promise.all([
    searchParams,
    requireAdminOrRedirect(),
    createSupabaseServerClient(),
  ]);
  if (!supabase) return null;

  const isFullAdmin = admin.role === "owner" || admin.role === "admin";

  const [
    inquiriesRes,
    booksRes,
    notesRes,
    closedEventsRes,
    confirmedPartnersRes,
    completedActionsRes,
  ] = await Promise.all([
    isFullAdmin
      ? supabase
          .from("inquiries")
          .select("id, category, name, status, created_at, source_path")
          .order("created_at", { ascending: false })
          .limit(200)
      : Promise.resolve({ data: [] }),
    supabase.from("books").select("id, title, is_published"),
    supabase
      .from("editorial_notes")
      .select("*")
      .order("updated_at", { ascending: false }),
    supabase
      .from("events")
      .select("id", { count: "exact", head: true })
      .eq("event_status", "encerrado")
      .eq("is_published", true),
    supabase
      .from("partners")
      .select("id", { count: "exact", head: true })
      .eq("is_confirmed", true)
      .eq("is_archived", false),
    supabase
      .from("social_actions")
      .select("id", { count: "exact", head: true })
      .eq("stage", "concluido")
      .eq("is_archived", false),
  ]);

  const inquiries = (inquiriesRes.data ?? []) as Pick<
    InquiryRecord,
    "id" | "category" | "name" | "status" | "created_at" | "source_path"
  >[];
  const books = booksRes.data ?? [];
  const notes = (notesRes.data ?? []) as EditorialNoteRecord[];

  const novos = inquiries.filter((i) => i.status === "novo").length;
  const draftBooks = books.filter((b) => !b.is_published).length;
  const closedEventsCount = closedEventsRes.count ?? 0;
  const confirmedPartnersCount = confirmedPartnersRes.count ?? 0;
  const completedActionsCount = completedActionsRes.count ?? 0;

  return (
    <div className="space-y-6">
      {query.erro === "permissao_insuficiente" ? (
        <div
          role="alert"
          className="rounded-[10px] border border-danger/50 bg-[#FFF5F5] px-4 py-3 text-sm text-danger"
        >
          Seu perfil de acesso (Editor de conteúdo) não possui permissão para abrir
          essa seção administrativa.
        </div>
      ) : null}

      <div className="rounded-[12px] border border-ink bg-surface p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="font-editorial text-3xl font-semibold text-ink">
              Visão geral da plataforma
            </h1>
            <p className="mt-1 text-sm text-muted">
              Indicadores apuráveis — <strong>Dados reais do banco</strong>. Nenhum
              número é simulado ou estimado automaticamente.
            </p>
          </div>
          <span className="rounded-full border border-border-subtle bg-canvas px-3 py-1 text-xs font-medium text-muted">
            Dados reais do banco
          </span>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {isFullAdmin ? (
            <div className="rounded-[10px] border border-border-subtle bg-canvas p-4">
              <p className="text-xs font-semibold text-muted uppercase">
                Contatos novos
              </p>
              <p className="mt-1 font-editorial text-3xl font-semibold text-ink">
                {novos}
              </p>
            </div>
          ) : (
            <div className="rounded-[10px] border border-border-subtle bg-canvas p-4">
              <p className="text-xs font-semibold text-muted uppercase">
                Livros em rascunho
              </p>
              <p className="mt-1 font-editorial text-3xl font-semibold text-ink">
                {draftBooks}
              </p>
            </div>
          )}

          <div className="rounded-[10px] border border-border-subtle bg-canvas p-4">
            <p className="text-xs font-semibold text-muted uppercase">
              Eventos realizados
            </p>
            <p className="mt-1 font-editorial text-3xl font-semibold text-ink">
              {closedEventsCount}
            </p>
          </div>

          <div className="rounded-[10px] border border-border-subtle bg-canvas p-4">
            <p className="text-xs font-semibold text-muted uppercase">
              Parceiros confirmados
            </p>
            <p className="mt-1 font-editorial text-3xl font-semibold text-ink">
              {confirmedPartnersCount}
            </p>
          </div>

          <div className="rounded-[10px] border border-border-subtle bg-canvas p-4">
            <p className="text-xs font-semibold text-muted uppercase">
              Ações concluídas
            </p>
            <p className="mt-1 font-editorial text-3xl font-semibold text-ink">
              {completedActionsCount}
            </p>
          </div>
        </div>
      </div>

      {/* Últimos contatos reais (apenas owner/admin) */}
      {isFullAdmin ? (
        <section className="rounded-[12px] border border-border-subtle bg-surface p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-editorial text-2xl font-semibold text-ink">
              Interessados e contatos recentes
            </h2>
            <Link
              href="/admin/contatos"
              className="text-sm font-semibold text-gold-deep underline underline-offset-4"
            >
              Ver todos os contatos
            </Link>
          </div>

          {inquiries.length === 0 ? (
            <p className="mt-4 text-sm text-muted">
              Nenhum contato foi recebido ainda pelos formulários da plataforma.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border-subtle">
              {inquiries.slice(0, 6).map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <span className="font-semibold text-ink">{item.name}</span>{" "}
                    <span className="text-muted">
                      · {INQUIRY_CATEGORY_LABELS[item.category]}
                    </span>
                  </div>
                  <span className="rounded-full border border-border-subtle bg-canvas px-2.5 py-0.5 text-xs font-medium text-ink">
                    {INQUIRY_STATUS_LABELS[item.status]}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      {/* Pendências editoriais privadas */}
      <section className="rounded-[12px] border border-border-subtle bg-surface p-6">
        <h2 className="font-editorial text-2xl font-semibold text-ink">
          Pendências e notas internas (privadas)
        </h2>
        <p className="mt-1 text-xs text-muted">
          Estas notas jamais são enviadas para as páginas públicas da plataforma.
        </p>

        {notes.length === 0 ? (
          <p className="mt-4 text-sm text-muted">
            Nenhuma nota editorial registrada no banco.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {notes.map((note) => (
              <div
                key={note.id}
                className="rounded-[10px] border border-border-subtle bg-canvas/70 p-4 text-sm"
              >
                <p className="text-xs font-semibold text-gold-deep uppercase">
                  {note.entity_type} · {note.entity_id}
                </p>
                <p className="mt-1 text-ink-soft">{note.internal_notes}</p>
                {Array.isArray(note.pending_items) &&
                note.pending_items.length > 0 ? (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-muted">
                    {note.pending_items.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
