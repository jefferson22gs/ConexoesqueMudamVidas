import Link from "next/link";
import { upsertBookAction } from "@/app/admin/actions";
import { getSupabaseSecretKey } from "@/lib/env";
import { signPreviewToken } from "@/lib/security/urls";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { BookRecord, EditorialNoteRecord } from "@/lib/types/domain";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function buildPreviewHref(id: string): string | null {
  const secret = getSupabaseSecretKey();
  if (!secret) return null;
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const token = signPreviewToken("book", id, exp, secret);
  return `/admin/previa/book/${id}?exp=${exp}&token=${encodeURIComponent(token)}`;
}

export default async function AdminLivrosPage({ searchParams }: PageProps) {
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();
  const [booksRes, notesRes] = supabase
    ? await Promise.all([
        supabase.from("books").select("*").order("sort_order", { ascending: true }),
        supabase.from("editorial_notes").select("*").eq("entity_type", "book"),
      ])
    : [{ data: [] }, { data: [] }];

  const books = (booksRes.data ?? []) as BookRecord[];
  const notesMap = new Map(
    ((notesRes.data ?? []) as EditorialNoteRecord[]).map((n) => [n.entity_id, n.internal_notes])
  );

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-ink bg-surface p-6">
        <h1 className="font-editorial text-3xl font-semibold text-ink">Livros</h1>
        <p className="mt-1 text-sm text-muted">
          O campo <strong>Publicado no site</strong> controla se a obra aparece
          publicamente. O <strong>Status editorial</strong> indica se já há canal de
          compra confirmado ou se é apresentação editorial.
        </p>
        {query.salvo === "1" ? (
          <p role="status" className="mt-3 text-sm font-medium text-success">
            Livro salvo com sucesso.
          </p>
        ) : null}
        {typeof query.erro === "string" ? (
          <p role="alert" className="mt-3 text-sm font-medium text-danger">
            {query.erro}
          </p>
        ) : null}
      </div>

      {/* Formulário para criar novo livro */}
      <details className="rounded-[12px] border border-gold bg-surface p-6">
        <summary className="cursor-pointer font-editorial text-2xl font-semibold text-ink">
          + Adicionar novo livro (salvo como rascunho por padrão)
        </summary>
        <form action={upsertBookAction} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input name="title" required placeholder="Título do livro" className="editorial-input" />
            <input name="slug" required placeholder="slug-do-livro" className="editorial-input" />
            <input name="subtitle" placeholder="Subtítulo (opcional)" className="editorial-input" />
            <input name="author_credits" required placeholder="Créditos de autoria/coautoria" className="editorial-input" />
            <select name="simone_role" defaultValue="autora" className="editorial-input">
              <option value="autora">Autora</option>
              <option value="coautora">Coautora</option>
              <option value="organizadora">Organizadora</option>
              <option value="participante">Participante</option>
            </select>
            <select name="editorial_status" defaultValue="em_preparacao" className="editorial-input">
              <option value="disponivel">Disponível em canal oficial</option>
              <option value="apresentacao_editorial">Apresentação editorial</option>
              <option value="em_preparacao">Em preparação</option>
              <option value="proposto">Proposta editorial (livro coletivo)</option>
            </select>
            <input name="publisher" placeholder="Editora (opcional)" className="editorial-input" />
            <input name="editorial_coordinator" placeholder="Coordenação editorial (opcional)" className="editorial-input" />
            <input name="cover_image_url" placeholder="URL da capa (/images/... ou https://...)" className="editorial-input" />
            <input name="cover_alt" required placeholder="Texto alternativo da capa" className="editorial-input" />
            <input name="purchase_url" type="url" placeholder="Link oficial de compra (https://...)" className="editorial-input" />
            <input name="purchase_label" placeholder="Texto do botão (ex.: Ver na Amazon)" className="editorial-input" />
          </div>
          <textarea name="short_description" required rows={2} placeholder="Apresentação curta" className="editorial-input" />
          <textarea name="full_description" required rows={3} placeholder="Descrição completa na landing page" className="editorial-input" />
          <textarea name="mentorship_teaser" rows={2} placeholder="Texto introdutório da mentoria ligada a este livro" className="editorial-input" />
          <textarea name="internal_notes" rows={2} placeholder="Notas internas privadas (nunca aparecem no site)" className="editorial-input" />
          <input type="hidden" name="required_query_params_json" value="{}" />
          <div className="flex flex-wrap items-center gap-5 text-sm">
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" name="is_published" className="h-4 w-4 accent-[#1A1816]" />
              Publicar no site
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" name="is_featured" className="h-4 w-4 accent-[#1A1816]" />
              Destacar na Home
            </label>
            <label className="inline-flex items-center gap-2">
              Ordem:
              <input name="sort_order" type="number" defaultValue={books.length + 1} className="editorial-input w-20" />
            </label>
          </div>
          <button type="submit" className="btn-primary text-sm">
            Criar livro
          </button>
        </form>
      </details>

      {/* Edição de livros existentes */}
      {books.map((book) => {
        const previewHref = buildPreviewHref(book.id);
        return (
          <form
            key={book.id}
            action={upsertBookAction}
            className="space-y-4 rounded-[12px] border border-border-subtle bg-surface p-6"
          >
            <input type="hidden" name="id" value={book.id} />

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-ink">
                  {book.title}
                </h2>
                <p className="text-xs text-muted">
                  /livros/{book.slug} ·{" "}
                  {book.is_published ? "Publicado no site" : "Rascunho privado"}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {previewHref ? (
                  <Link href={previewHref} className="btn-secondary min-h-[38px] px-3 py-1.5 text-xs">
                    Prévia protegida
                  </Link>
                ) : null}
                {book.is_published ? (
                  <Link
                    href={`/livros/${book.slug}`}
                    className="btn-gold min-h-[38px] px-3 py-1.5 text-xs"
                  >
                    Abrir página pública
                  </Link>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-muted uppercase">Título</label>
                <input name="title" required defaultValue={book.title} className="editorial-input mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted uppercase">Slug</label>
                <input name="slug" required defaultValue={book.slug} className="editorial-input mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted uppercase">Subtítulo</label>
                <input name="subtitle" defaultValue={book.subtitle ?? ""} className="editorial-input mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted uppercase">Créditos</label>
                <input name="author_credits" required defaultValue={book.author_credits} className="editorial-input mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted uppercase">Papel de Simone</label>
                <select name="simone_role" defaultValue={book.simone_role} className="editorial-input mt-1">
                  <option value="autora">Autora</option>
                  <option value="coautora">Coautora</option>
                  <option value="organizadora">Organizadora</option>
                  <option value="participante">Participante</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted uppercase">Status editorial</label>
                <select name="editorial_status" defaultValue={book.editorial_status} className="editorial-input mt-1">
                  <option value="disponivel">Disponível em canal oficial</option>
                  <option value="apresentacao_editorial">Apresentação editorial</option>
                  <option value="em_preparacao">Em preparação</option>
                  <option value="proposto">Proposta editorial (livro coletivo)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted uppercase">Editora</label>
                <input name="publisher" defaultValue={book.publisher ?? ""} className="editorial-input mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted uppercase">Coordenação editorial</label>
                <input name="editorial_coordinator" defaultValue={book.editorial_coordinator ?? ""} className="editorial-input mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted uppercase">Capa (URL)</label>
                <input name="cover_image_url" defaultValue={book.cover_image_url ?? ""} className="editorial-input mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted uppercase">Texto alternativo da capa</label>
                <input name="cover_alt" required defaultValue={book.cover_alt} className="editorial-input mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted uppercase">Link externo oficial</label>
                <input name="purchase_url" type="url" defaultValue={book.purchase_url ?? ""} className="editorial-input mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted uppercase">Rótulo do botão de compra</label>
                <input name="purchase_label" defaultValue={book.purchase_label ?? ""} className="editorial-input mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted uppercase">ASIN (opcional)</label>
                <input name="asin" defaultValue={book.asin ?? ""} className="editorial-input mt-1" />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted uppercase">
                  Parâmetros comerciais obrigatórios (JSON, ex.: {"{\"parceiro\":\"11972\"}"})
                </label>
                <input
                  name="required_query_params_json"
                  defaultValue={JSON.stringify(book.required_query_params ?? {})}
                  className="editorial-input mt-1 font-mono text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-muted uppercase">Descrição curta</label>
              <textarea name="short_description" required rows={2} defaultValue={book.short_description} className="editorial-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted uppercase">Descrição completa</label>
              <textarea name="full_description" required rows={3} defaultValue={book.full_description} className="editorial-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted uppercase">Chamada da mentoria ligada ao livro</label>
              <textarea name="mentorship_teaser" rows={2} defaultValue={book.mentorship_teaser} className="editorial-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted uppercase">Notas internas privadas (não publicadas)</label>
              <textarea
                name="internal_notes"
                rows={2}
                defaultValue={notesMap.get(book.id) ?? ""}
                className="editorial-input mt-1 bg-canvas/50"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-4">
              <div className="flex flex-wrap items-center gap-5 text-sm">
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" name="is_published" defaultChecked={book.is_published} className="h-4 w-4 accent-[#1A1816]" />
                  Publicado no site
                </label>
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" name="is_featured" defaultChecked={book.is_featured} className="h-4 w-4 accent-[#1A1816]" />
                  Destaque
                </label>
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" name="is_archived" defaultChecked={book.is_archived} className="h-4 w-4 accent-[#1A1816]" />
                  Arquivado
                </label>
                <label className="inline-flex items-center gap-2">
                  Ordem:
                  <input name="sort_order" type="number" defaultValue={book.sort_order} className="editorial-input w-20" />
                </label>
              </div>
              <button type="submit" className="btn-primary text-sm">
                Salvar alterações
              </button>
            </div>
          </form>
        );
      })}
    </div>
  );
}
