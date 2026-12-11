import { upsertRoadmapMilestoneAction } from "@/app/admin/platform-actions";
import { requireRoleOrRedirect } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { RoadmapMilestoneRecord, RoadmapStatus } from "@/lib/types/domain";
import { ROADMAP_STATUSES } from "@/lib/validation/schemas";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const ROADMAP_LABELS: Record<RoadmapStatus, string> = {
  rascunho: "Rascunho interno (privado)",
  aprovado: "Aprovado",
  em_andamento: "Em andamento",
  concluido: "Concluído",
};

export default async function AdminPlanoEstrategicoPage({
  searchParams,
}: PageProps) {
  await requireRoleOrRedirect(["owner", "admin"]);
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();

  const { data } = supabase
    ? await supabase
        .from("roadmap_milestones")
        .select("*")
        .order("phase_order", { ascending: true })
    : { data: [] };

  const milestones = (data ?? []) as RoadmapMilestoneRecord[];

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-ink bg-surface p-6">
        <h1 className="font-editorial text-3xl font-semibold text-ink">
          Plano estratégico de implantação (interno)
        </h1>
        <p className="mt-1 text-sm text-muted">
          Roteiro sugerido de seis meses e etapas de governança. Todo marco nasce como{" "}
          <strong>rascunho privado</strong> e jamais aparece publicamente sem status
          aprovado e publicação explícita.
        </p>
        {query.salvo === "1" ? (
          <p role="status" className="mt-3 text-sm font-medium text-success">
            Marco estratégico salvo com sucesso.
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
          + Adicionar marco estratégico
        </summary>
        <form action={upsertRoadmapMilestoneAction} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input name="title" required placeholder="Título da etapa" className="editorial-input sm:col-span-2" />
            <input name="phase_order" type="number" defaultValue={milestones.length + 1} placeholder="Ordem" className="editorial-input" />
            <input name="period_label" placeholder="Período sugerido (ex.: Mês 1)" className="editorial-input" />
            <select name="status" defaultValue="rascunho" className="editorial-input sm:col-span-2">
              {ROADMAP_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {ROADMAP_LABELS[st]}
                </option>
              ))}
            </select>
          </div>
          <textarea name="description" rows={3} placeholder="Descrição da etapa" className="editorial-input" />
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" name="is_public" className="h-4 w-4 accent-[#1A1816]" />
            Liberar marco para eventual exibição pública (exige status diferente de Rascunho)
          </label>
          <div>
            <button type="submit" className="btn-primary text-sm">
              Criar marco
            </button>
          </div>
        </form>
      </details>

      {milestones.map((item) => (
        <form
          key={item.id}
          action={upsertRoadmapMilestoneAction}
          className="space-y-4 rounded-[12px] border border-border-subtle bg-surface p-6"
        >
          <input type="hidden" name="id" value={item.id} />
          <div className="border-b border-border-subtle pb-3">
            <h2 className="font-editorial text-2xl font-semibold text-ink">
              {item.period_label ? `${item.period_label} — ` : ""}
              {item.title}
            </h2>
            <p className="text-xs text-muted">
              Status: {ROADMAP_LABELS[item.status]} ·{" "}
              {item.is_public && item.status !== "rascunho"
                ? "Liberado para público"
                : "Somente interno"}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input name="title" required defaultValue={item.title} className="editorial-input sm:col-span-2" />
            <input name="phase_order" type="number" defaultValue={item.phase_order} className="editorial-input" />
            <input name="period_label" defaultValue={item.period_label} placeholder="Período" className="editorial-input" />
            <select name="status" defaultValue={item.status} className="editorial-input sm:col-span-2">
              {ROADMAP_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {ROADMAP_LABELS[st]}
                </option>
              ))}
            </select>
          </div>

          <textarea name="description" rows={3} defaultValue={item.description} className="editorial-input" />

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-4">
            <label className="inline-flex items-center gap-2 text-sm">
              <input type="checkbox" name="is_public" defaultChecked={item.is_public} className="h-4 w-4 accent-[#1A1816]" />
              Marco aprovado para visualização pública (status não pode ser Rascunho)
            </label>
            <button type="submit" className="btn-primary text-sm">
              Salvar marco
            </button>
          </div>
        </form>
      ))}
    </div>
  );
}
