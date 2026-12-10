import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  INQUIRY_CATEGORY_LABELS,
  INQUIRY_STATUS_LABELS,
  type EditorialNoteRecord,
  type InquiryRecord,
} from "@/lib/types/domain";

export default async function AdminOverviewPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const [inquiriesRes, booksRes, notesRes] = await Promise.all([
    supabase
      .from("inquiries")
      .select("id, category, name, status, created_at, source_path")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase.from("books").select("id, title, is_published"),
    supabase.from("editorial_notes").select("*").order("updated_at", { ascending: false }),
  ]);

  const inquiries = (inquiriesRes.data ?? []) as Pick<
    InquiryRecord,
    "id" | "category" | "name" | "status" | "created_at" | "source_path"
  >[];
  const books = booksRes.data ?? [];
  const notes = (notesRes.data ?? []) as EditorialNoteRecord[];

  const novos = inquiries.filter((i) => i.status === "novo").length;
  const emConversa = inquiries.filter((i) => i.status === "em_conversa").length;
  const concluidos = inquiries.filter((i) => i.status === "concluido").length;
  const draftBooks = books.filter((b) => !b.is_published).length;

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-ink bg-surface p-6">
        <h1 className="font-editorial text-3xl font-semibold text-ink">
          Visão geral do site
        </h1>
        <p className="mt-1 text-sm text-muted">
          Acompanhe os contatos recebidos pelo formulário e as pendências editoriais em
          aberto. Os indicadores refletem apenas registros reais do banco deste site.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-[10px] border border-border-subtle bg-canvas p-4">
            <p className="text-xs font-semibold text-muted uppercase">Contatos novos</p>
            <p className="mt-1 font-editorial text-3xl font-semibold text-ink">{novos}</p>
          </div>
          <div className="rounded-[10px] border border-border-subtle bg-canvas p-4">
            <p className="text-xs font-semibold text-muted uppercase">Em conversa</p>
            <p className="mt-1 font-editorial text-3xl font-semibold text-ink">
              {emConversa}
            </p>
          </div>
          <div className="rounded-[10px] border border-border-subtle bg-canvas p-4">
            <p className="text-xs font-semibold text-muted uppercase">Concluídos</p>
            <p className="mt-1 font-editorial text-3xl font-semibold text-ink">
              {concluidos}
            </p>
          </div>
          <div className="rounded-[10px] border border-border-subtle bg-canvas p-4">
            <p className="text-xs font-semibold text-muted uppercase">Livros rascunho</p>
            <p className="mt-1 font-editorial text-3xl font-semibold text-ink">
              {draftBooks}
            </p>
          </div>
        </div>
      </div>

      {/* Últimos contatos reais */}
      <section className="rounded-[12px] border border-border-subtle bg-surface p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-editorial text-2xl font-semibold text-ink">
            Contatos recentes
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
            Nenhum contato foi recebido ainda pelos formulários do site.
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

      {/* Pendências editoriais privadas */}
      <section className="rounded-[12px] border border-border-subtle bg-surface p-6">
        <h2 className="font-editorial text-2xl font-semibold text-ink">
          Pendências e notas internas (privadas)
        </h2>
        <p className="mt-1 text-xs text-muted">
          Estas notas jamais são enviadas para as páginas públicas do site.
        </p>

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
              {Array.isArray(note.pending_items) && note.pending_items.length > 0 ? (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-muted">
                  {note.pending_items.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
