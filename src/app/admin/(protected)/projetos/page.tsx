import Link from "next/link";
import { upsertProjectAction } from "@/app/admin/actions";
import { getSupabaseSecretKey } from "@/lib/env";
import { signPreviewToken } from "@/lib/security/urls";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  PLATFORM_STATUS_LABELS,
  type EditorialNoteRecord,
  type PillarRecord,
  type ProgramAreaRecord,
  type ProjectRecord,
} from "@/lib/types/domain";
import { PLATFORM_STATUSES } from "@/lib/validation/schemas";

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
  const [projectsRes, notesRes, pillarsRes, areasRes] = supabase
    ? await Promise.all([
        supabase
          .from("projects")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase
          .from("editorial_notes")
          .select("*")
          .eq("entity_type", "project"),
        supabase
          .from("pillars")
          .select("id, title")
          .order("sort_order", { ascending: true }),
        supabase
          .from("program_areas")
          .select("id, title")
          .order("sort_order", { ascending: true }),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }, { data: [] }];

  const projects = (projectsRes.data ?? []) as ProjectRecord[];
  const pillars = (pillarsRes.data ?? []) as Pick<PillarRecord, "id" | "title">[];
  const areas = (areasRes.data ?? []) as Pick<ProgramAreaRecord, "id" | "title">[];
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
          Projetos e iniciativas
        </h1>
        <p className="mt-1 text-sm text-muted">
          Cadastre projetos ligados aos pilares e frentes do movimento com estado
          transparente (ideia, planejamento, aberto, em andamento, concluído ou
          arquivado).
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
            <select name="category" defaultValue="iniciativa" className="editorial-input">
              <option value="iniciativa">Iniciativa do movimento</option>
              <option value="coautoria">Coautoria</option>
              <option value="palestra">Palestra</option>
              <option value="parceria">Parceria</option>
            </select>
            <select name="project_state" defaultValue="planejamento" className="editorial-input">
              {PLATFORM_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {PLATFORM_STATUS_LABELS[st]}
                </option>
              ))}
            </select>
            <select name="pillar_id" defaultValue="" className="editorial-input">
              <option value="">Pilar relacionado (opcional)</option>
              {pillars.map((pil) => (
                <option key={pil.id} value={pil.id}>
                  {pil.title}
                </option>
              ))}
            </select>
            <select name="program_area_id" defaultValue="" className="editorial-input">
              <option value="">Frente do movimento (opcional)</option>
              {areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.title}
                </option>
              ))}
            </select>
            <input name="responsible" placeholder="Responsável confirmado (opcional)" className="editorial-input" />
            <input name="locality" placeholder="Localidade (opcional)" className="editorial-input" />
            <input name="participants" placeholder="Participantes (opcional)" className="editorial-input" />
            <input name="cta_label" placeholder="Rótulo do CTA (opcional)" className="editorial-input" />
            <input name="cta_url" placeholder="Link do CTA (/... ou https://...)" className="editorial-input sm:col-span-2" />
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
                <h2 className="font-editorial text-2xl font-semibold text-ink">
                  {p.title}
                </h2>
                <p className="text-xs text-muted">
                  /projetos/{p.slug} · {PLATFORM_STATUS_LABELS[p.project_state] ?? p.project_state} ·{" "}
                  {p.is_published ? "Publicado" : "Rascunho privado"}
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
              <input name="title" required defaultValue={p.title} className="editorial-input" />
              <input name="slug" required defaultValue={p.slug} className="editorial-input" />
              <select name="category" defaultValue={p.category} className="editorial-input">
                <option value="iniciativa">Iniciativa do movimento</option>
                <option value="coautoria">Coautoria</option>
                <option value="palestra">Palestra</option>
                <option value="parceria">Parceria</option>
                {p.category === "consulta" ? (
                  <option value="consulta">Legado (consulta)</option>
                ) : null}
              </select>
              <select name="project_state" defaultValue={p.project_state} className="editorial-input">
                {PLATFORM_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {PLATFORM_STATUS_LABELS[st]}
                  </option>
                ))}
              </select>
              <select name="pillar_id" defaultValue={p.pillar_id ?? ""} className="editorial-input">
                <option value="">Sem pilar</option>
                {pillars.map((pil) => (
                  <option key={pil.id} value={pil.id}>
                    {pil.title}
                  </option>
                ))}
              </select>
              <select name="program_area_id" defaultValue={p.program_area_id ?? ""} className="editorial-input">
                <option value="">Sem frente vinculada</option>
                {areas.map((area) => (
                  <option key={area.id} value={area.id}>
                    {area.title}
                  </option>
                ))}
              </select>
              <input name="responsible" defaultValue={p.responsible ?? ""} placeholder="Responsável confirmado" className="editorial-input" />
              <input name="locality" defaultValue={p.locality ?? ""} placeholder="Localidade" className="editorial-input" />
              <input name="participants" defaultValue={p.participants ?? ""} placeholder="Participantes" className="editorial-input" />
              <input name="cta_label" defaultValue={p.cta_label ?? ""} placeholder="Texto do CTA" className="editorial-input" />
              <input name="cta_url" defaultValue={p.cta_url ?? ""} placeholder="URL do CTA" className="editorial-input sm:col-span-2" />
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
