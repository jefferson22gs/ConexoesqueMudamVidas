import Link from "next/link";
import { upsertProgramAreaAction } from "@/app/admin/platform-actions";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PLATFORM_STATUS_LABELS, type ProgramAreaRecord } from "@/lib/types/domain";
import { PLATFORM_STATUSES } from "@/lib/validation/schemas";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminFrentesPage({ searchParams }: PageProps) {
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data } = supabase
    ? await supabase
        .from("program_areas")
        .select("*")
        .order("sort_order", { ascending: true })
    : { data: [] };

  const areas = (data ?? []) as ProgramAreaRecord[];

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-ink bg-surface p-6">
        <h1 className="font-editorial text-3xl font-semibold text-ink">
          Frentes de atuação
        </h1>
        <p className="mt-1 text-sm text-muted">
          Gerencie as cinco frentes do movimento (Encontros, Mentorias, Literatura,
          Empreendedorismo e Ação Social) e mantenha o status sempre transparente
          conforme o estágio real de cada frente.
        </p>
        {query.salvo === "1" ? (
          <p role="status" className="mt-3 text-sm font-medium text-success">
            Frente salva com sucesso.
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
          + Adicionar nova frente
        </summary>
        <form action={upsertProgramAreaAction} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input name="title" required placeholder="Título da frente" className="editorial-input" />
            <input name="slug" required placeholder="slug-da-frente" className="editorial-input" />
            <input name="href" required placeholder="Rota interna (ex.: /encontros)" className="editorial-input" />
            <select name="status" defaultValue="planejamento" className="editorial-input">
              {PLATFORM_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {PLATFORM_STATUS_LABELS[st]}
                </option>
              ))}
            </select>
          </div>
          <textarea name="summary" required rows={2} placeholder="Resumo curto" className="editorial-input" />
          <textarea name="body" rows={3} placeholder="Descrição detalhada (opcional)" className="editorial-input" />
          <div className="flex flex-wrap items-center gap-5 text-sm">
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" name="is_published" className="h-4 w-4 accent-[#1A1816]" />
              Publicar no site
            </label>
            <label className="inline-flex items-center gap-2">
              Ordem:
              <input name="sort_order" type="number" defaultValue={areas.length + 1} className="editorial-input w-20" />
            </label>
          </div>
          <button type="submit" className="btn-primary text-sm">
            Criar frente
          </button>
        </form>
      </details>

      {areas.map((area) => (
        <form
          key={area.id}
          action={upsertProgramAreaAction}
          className="space-y-4 rounded-[12px] border border-border-subtle bg-surface p-6"
        >
          <input type="hidden" name="id" value={area.id} />
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-ink">
                {area.title}
              </h2>
              <p className="text-xs text-muted">
                {area.href} · Status: {PLATFORM_STATUS_LABELS[area.status]}
              </p>
            </div>
            <Link
              href={area.href}
              className="btn-gold min-h-[38px] px-3 py-1.5 text-xs"
            >
              Abrir rota
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-muted uppercase">Título</label>
              <input name="title" required defaultValue={area.title} className="editorial-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted uppercase">Slug</label>
              <input name="slug" required defaultValue={area.slug} className="editorial-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted uppercase">Rota interna</label>
              <input name="href" required defaultValue={area.href} className="editorial-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted uppercase">Status atual</label>
              <select name="status" defaultValue={area.status} className="editorial-input mt-1">
                {PLATFORM_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {PLATFORM_STATUS_LABELS[st]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted uppercase">Resumo</label>
            <textarea name="summary" required rows={2} defaultValue={area.summary} className="editorial-input mt-1" />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted uppercase">Descrição complementar</label>
            <textarea name="body" rows={3} defaultValue={area.body} className="editorial-input mt-1" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-4">
            <div className="flex flex-wrap items-center gap-5 text-sm">
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" name="is_published" defaultChecked={area.is_published} className="h-4 w-4 accent-[#1A1816]" />
                Publicado
              </label>
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" name="is_archived" defaultChecked={area.is_archived} className="h-4 w-4 accent-[#1A1816]" />
                Arquivado
              </label>
              <label className="inline-flex items-center gap-2">
                Ordem:
                <input name="sort_order" type="number" defaultValue={area.sort_order} className="editorial-input w-20" />
              </label>
            </div>
            <button type="submit" className="btn-primary text-sm">
              Salvar frente
            </button>
          </div>
        </form>
      ))}
    </div>
  );
}
