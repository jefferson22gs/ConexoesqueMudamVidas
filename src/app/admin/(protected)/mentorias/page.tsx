import Link from "next/link";
import { upsertMentorshipAction } from "@/app/admin/actions";
import { getSupabaseSecretKey } from "@/lib/env";
import { signPreviewToken } from "@/lib/security/urls";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  MENTORSHIP_FOCUS_LABELS,
  type BookRecord,
  type EditorialNoteRecord,
  type MentorshipRecord,
} from "@/lib/types/domain";
import { MENTORSHIP_FOCUS_AREAS } from "@/lib/validation/schemas";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function buildPreviewHref(id: string): string | null {
  const secret = getSupabaseSecretKey();
  if (!secret) return null;
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const token = signPreviewToken("mentorship", id, exp, secret);
  return `/admin/previa/mentorship/${id}?exp=${exp}&token=${encodeURIComponent(token)}`;
}

export default async function AdminMentoriasPage({ searchParams }: PageProps) {
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();
  const [booksRes, mentorshipsRes, notesRes] = supabase
    ? await Promise.all([
        supabase
          .from("books")
          .select("id, title, slug")
          .order("sort_order", { ascending: true }),
        supabase
          .from("mentorships")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase
          .from("editorial_notes")
          .select("*")
          .eq("entity_type", "mentorship"),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];

  const books = (booksRes.data ?? []) as Pick<BookRecord, "id" | "title" | "slug">[];
  const mentorships = (mentorshipsRes.data ?? []) as MentorshipRecord[];
  const notesMap = new Map(
    ((notesRes.data ?? []) as EditorialNoteRecord[]).map((n) => [
      n.entity_id,
      n.internal_notes,
    ])
  );

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-ink bg-surface p-6">
        <h1 className="font-editorial text-3xl font-semibold text-ink">
          Mentorias (por livro e trilhas gerais)
        </h1>
        <p className="mt-1 text-sm text-muted">
          Escolha <strong>Vinculada a um livro</strong> (livro obrigatório) ou{" "}
          <strong>Trilha geral de desenvolvimento</strong> (sem vínculo a livro).
          Campos opcionais deixados em branco ficam automaticamente ocultos na página
          pública.
        </p>
        {query.salvo === "1" ? (
          <p role="status" className="mt-3 text-sm font-medium text-success">
            Mentoria salva com sucesso.
          </p>
        ) : null}
        {typeof query.erro === "string" ? (
          <p role="alert" className="mt-3 text-sm font-medium text-danger">
            {query.erro}
          </p>
        ) : null}
      </div>

      <details className="rounded-[12px] border border-gold bg-surface p-6">
        <summary className="cursor-pointer font-editorial text-2xl font-semibold text-ink">
          + Criar nova mentoria
        </summary>
        <form action={upsertMentorshipAction} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <select name="mentorship_kind" defaultValue="livro" className="editorial-input">
              <option value="livro">Vinculada a um livro (livro obrigatório)</option>
              <option value="geral">Trilha geral de desenvolvimento (sem livro)</option>
            </select>
            <select name="book_id" defaultValue="" className="editorial-input">
              <option value="">Livro vinculado (obrigatório se tipo = livro)</option>
              {books.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </select>
            <select name="focus_area" defaultValue="" className="editorial-input">
              <option value="">Área temática (opcional)</option>
              {MENTORSHIP_FOCUS_AREAS.map((area) => (
                <option key={area} value={area}>
                  {MENTORSHIP_FOCUS_LABELS[area]}
                </option>
              ))}
            </select>
            <select name="offer_status" defaultValue="interesse" className="editorial-input">
              <option value="interesse">Captação de interesse</option>
              <option value="aberta">Oferta aberta</option>
              <option value="encerrada">Encerrada</option>
            </select>
            <input name="title" required placeholder="Título da mentoria" className="editorial-input" />
            <input name="slug" required placeholder="slug-da-mentoria" className="editorial-input" />
          </div>
          <textarea name="summary" required rows={2} placeholder="Resumo aprovado" className="editorial-input" />
          <textarea name="body" rows={3} placeholder="Descrição detalhada (opcional)" className="editorial-input" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input name="audience" placeholder="Público (opcional)" className="editorial-input" />
            <input name="format" placeholder="Formato (opcional)" className="editorial-input" />
            <input name="duration" placeholder="Duração (opcional)" className="editorial-input" />
            <input name="pricing_notes" placeholder="Valores (opcional)" className="editorial-input" />
            <input name="conditions" placeholder="Condições (opcional)" className="editorial-input" />
            <input name="external_cta_url" type="url" placeholder="Link externo oficial (opcional)" className="editorial-input" />
            <input name="external_cta_label" placeholder="Texto do CTA externo (opcional)" className="editorial-input" />
          </div>
          <textarea name="internal_notes" rows={2} placeholder="Notas internas privadas" className="editorial-input" />
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" name="is_published" className="h-4 w-4 accent-[#1A1816]" />
            Publicar página /mentorias/[slug]
          </label>
          <div>
            <button type="submit" className="btn-primary text-sm">
              Criar mentoria
            </button>
          </div>
        </form>
      </details>

      {mentorships.map((m) => {
        const previewHref = buildPreviewHref(m.id);
        return (
          <form
            key={m.id}
            action={upsertMentorshipAction}
            className="space-y-4 rounded-[12px] border border-border-subtle bg-surface p-6"
          >
            <input type="hidden" name="id" value={m.id} />

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-ink">
                  {m.title}
                </h2>
                <p className="text-xs text-muted">
                  /mentorias/{m.slug} ·{" "}
                  {m.mentorship_kind === "geral" ? "Trilha geral" : "Mentoria de livro"}{" "}
                  · {m.is_published ? "Publicada" : "Rascunho privado"}
                </p>
              </div>
              {previewHref ? (
                <Link
                  href={previewHref}
                  className="btn-secondary min-h-[38px] px-3 py-1.5 text-xs"
                >
                  Prévia protegida
                </Link>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-muted uppercase">
                  Tipo de mentoria
                </label>
                <select
                  name="mentorship_kind"
                  defaultValue={m.mentorship_kind ?? "livro"}
                  className="editorial-input mt-1"
                >
                  <option value="livro">Vinculada a um livro</option>
                  <option value="geral">Trilha geral (sem livro)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted uppercase">
                  Livro vinculado (somente se tipo = livro)
                </label>
                <select
                  name="book_id"
                  defaultValue={m.book_id ?? ""}
                  className="editorial-input mt-1"
                >
                  <option value="">Sem livro vinculado</option>
                  {books.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted uppercase">
                  Área temática
                </label>
                <select
                  name="focus_area"
                  defaultValue={m.focus_area ?? ""}
                  className="editorial-input mt-1"
                >
                  <option value="">Opcional</option>
                  {MENTORSHIP_FOCUS_AREAS.map((area) => (
                    <option key={area} value={area}>
                      {MENTORSHIP_FOCUS_LABELS[area]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted uppercase">
                  Estado da oferta
                </label>
                <select
                  name="offer_status"
                  defaultValue={m.offer_status}
                  className="editorial-input mt-1"
                >
                  <option value="interesse">Captação de interesse</option>
                  <option value="aberta">Oferta aberta</option>
                  <option value="encerrada">Encerrada</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted uppercase">
                  Título
                </label>
                <input name="title" required defaultValue={m.title} className="editorial-input mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted uppercase">
                  Slug
                </label>
                <input name="slug" required defaultValue={m.slug} className="editorial-input mt-1" />
              </div>
            </div>

            <textarea name="summary" required rows={2} defaultValue={m.summary} className="editorial-input" />
            <textarea name="body" rows={3} defaultValue={m.body} placeholder="Descrição completa" className="editorial-input" />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input name="audience" defaultValue={m.audience ?? ""} placeholder="Público (opcional)" className="editorial-input" />
              <input name="format" defaultValue={m.format ?? ""} placeholder="Formato (opcional)" className="editorial-input" />
              <input name="duration" defaultValue={m.duration ?? ""} placeholder="Duração (opcional)" className="editorial-input" />
              <input name="pricing_notes" defaultValue={m.pricing_notes ?? ""} placeholder="Valores (opcional)" className="editorial-input" />
              <input name="conditions" defaultValue={m.conditions ?? ""} placeholder="Condições (opcional)" className="editorial-input" />
              <input name="external_cta_url" type="url" defaultValue={m.external_cta_url ?? ""} placeholder="Link externo oficial" className="editorial-input" />
              <input name="external_cta_label" defaultValue={m.external_cta_label ?? ""} placeholder="Texto do CTA externo" className="editorial-input" />
            </div>

            <textarea
              name="internal_notes"
              rows={2}
              defaultValue={notesMap.get(m.id) ?? ""}
              placeholder="Notas internas privadas"
              className="editorial-input bg-canvas/50"
            />

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-4">
              <div className="flex flex-wrap items-center gap-5 text-sm">
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" name="is_published" defaultChecked={m.is_published} className="h-4 w-4 accent-[#1A1816]" />
                  Publicada no site
                </label>
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" name="is_archived" defaultChecked={m.is_archived} className="h-4 w-4 accent-[#1A1816]" />
                  Arquivada
                </label>
                <label className="inline-flex items-center gap-2">
                  Ordem:
                  <input name="sort_order" type="number" defaultValue={m.sort_order} className="editorial-input w-20" />
                </label>
              </div>
              <button type="submit" className="btn-primary text-sm">
                Salvar mentoria
              </button>
            </div>
          </form>
        );
      })}
    </div>
  );
}
