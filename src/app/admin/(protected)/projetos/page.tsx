import Link from "next/link";
import { upsertProjectAction } from "@/app/admin/actions";
import { getSupabaseSecretKey } from "@/lib/env";
import { signPreviewToken } from "@/lib/security/urls";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { EditorialNoteRecord, ProjectRecord } from "@/lib/types/domain";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function buildPreviewHref(id: string): string | null {
  const secret = getSupabaseSecretKey();
  if (!secret) return null;
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const token = signPreviewToken("project", id, exp, secret);
  return `/admin/previa/project/${id}?exp=${exp}&token=${encodeURIComponent(token)}`;
}

export default async function AdminProjetosPage({ searchParams }: PageProps) {
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();
  const [projectsRes, notesRes] = supabase
    ? await Promise.all([
        supabase.from("projects").select("*").order("sort_order", { ascending: true }),
        supabase.from("editorial_notes").select("*").eq("entity_type", "project"),
      ])
    : [{ data: [] }, { data: [] }];

  const projects = (projectsRes.data ?? []) as ProjectRecord[];
  const notesMap = new Map(
    ((notesRes.data ?? []) as EditorialNoteRecord[]).map((n) => [n.entity_id, n.internal_notes])
  );

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-ink bg-surface p-6">
        <h1 className="font-editorial text-3xl font-semibold text-ink">
          Projetos, coautorias e novas iniciativas
        </h1>
        <p className="mt-1 text-sm text-muted">
          Cadastre projetos de coautoria, parcerias, consultas, palestras ou novas
          iniciativas sem precisar alterar código.
        </p>
        {query.salvo === "1" ? (
          <p role="status" className="mt-3 text-sm font-medium text-success">
            Projeto salvo com sucesso.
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
          + Adicionar novo projeto
        </summary>
        <form action={upsertProjectAction} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input name="title" required placeholder="Título do projeto" className="editorial-input" />
            <input name="slug" required placeholder="slug-do-projeto" className="editorial-input" />
            <select name="category" defaultValue="coautoria" className="editorial-input">
              <option value="coautoria">Coautoria</option>
              <option value="palestra">Palestra</option>
              <option value="parceria">Parceria</option>
              <option value="consulta">Consulta</option>
              <option value="iniciativa">Nova iniciativa</option>
            </select>
            <select name="project_state" defaultValue="em_planejamento" className="editorial-input">
              <option value="em_planejamento">Em planejamento</option>
              <option value="captando_interesse">Captando interesse</option>
              <option value="ativo">Ativo</option>
              <option value="concluido">Concluído</option>
            </select>
            <input name="participants" placeholder="Participantes (opcional)" className="editorial-input" />
            <input name="cta_label" placeholder="Rótulo do CTA (opcional)" className="editorial-input" />
            <input name="cta_url" placeholder="Link do CTA (/... ou https://...)" className="editorial-input" />
          </div>
          <textarea name="summary" required rows={2} placeholder="Resumo" className="editorial-input" />
          <textarea name="content" rows={3} placeholder="Conteúdo detalhado" className="editorial-input" />
          <textarea name="internal_notes" rows={2} placeholder="Notas internas privadas" className="editorial-input" />
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" name="is_published" className="h-4 w-4 accent-[#1A1816]" />
            Publicar no site
          </label>
          <div>
            <button type="submit" className="btn-primary text-sm">
              Criar projeto
            </button>
          </div>
        </form>
      </details>

      {projects.map((p) => {
        const previewHref = buildPreviewHref(p.id);
        return (
          <form
            key={p.id}
            action={upsertProjectAction}
            className="space-y-4 rounded-[12px] border border-border-subtle bg-surface p-6"
          >
            <input type="hidden" name="id" value={p.id} />
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-ink">{p.title}</h2>
                <p className="text-xs text-muted">
                  /projetos/{p.slug} · {p.is_published ? "Publicado" : "Rascunho privado"}
                </p>
              </div>
              {previewHref ? (
                <Link href={previewHref} className="btn-secondary min-h-[38px] px-3 py-1.5 text-xs">
                  Prévia protegida
                </Link>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input name="title" required defaultValue={p.title} className="editorial-input" />
              <input name="slug" required defaultValue={p.slug} className="editorial-input" />
              <select name="category" defaultValue={p.category} className="editorial-input">
                <option value="coautoria">Coautoria</option>
                <option value="palestra">Palestra</option>
                <option value="parceria">Parceria</option>
                <option value="consulta">Consulta</option>
                <option value="iniciativa">Nova iniciativa</option>
              </select>
              <select name="project_state" defaultValue={p.project_state} className="editorial-input">
                <option value="em_planejamento">Em planejamento</option>
                <option value="captando_interesse">Captando interesse</option>
                <option value="ativo">Ativo</option>
                <option value="concluido">Concluído</option>
              </select>
              <input name="participants" defaultValue={p.participants ?? ""} placeholder="Participantes" className="editorial-input" />
              <input name="cta_label" defaultValue={p.cta_label ?? ""} placeholder="Texto do CTA" className="editorial-input" />
              <input name="cta_url" defaultValue={p.cta_url ?? ""} placeholder="URL do CTA" className="editorial-input" />
            </div>

            <textarea name="summary" required rows={2} defaultValue={p.summary} className="editorial-input" />
            <textarea name="content" rows={3} defaultValue={p.content} className="editorial-input" />
            <textarea
              name="internal_notes"
              rows={2}
              defaultValue={notesMap.get(p.id) ?? ""}
              placeholder="Notas internas privadas"
              className="editorial-input bg-canvas/50"
            />

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-4">
              <div className="flex flex-wrap items-center gap-5 text-sm">
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" name="is_published" defaultChecked={p.is_published} className="h-4 w-4 accent-[#1A1816]" />
                  Publicado
                </label>
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" name="is_featured" defaultChecked={p.is_featured} className="h-4 w-4 accent-[#1A1816]" />
                  Destaque
                </label>
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" name="is_archived" defaultChecked={p.is_archived} className="h-4 w-4 accent-[#1A1816]" />
                  Arquivado
                </label>
                <label className="inline-flex items-center gap-2">
                  Ordem:
                  <input name="sort_order" type="number" defaultValue={p.sort_order} className="editorial-input w-20" />
                </label>
              </div>
              <button type="submit" className="btn-primary text-sm">
                Salvar projeto
              </button>
            </div>
          </form>
        );
      })}
    </div>
  );
}
