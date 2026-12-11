import { upsertSocialActionAction } from "@/app/admin/platform-actions";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  PLATFORM_STATUS_LABELS,
  type PillarRecord,
  type SocialActionRecord,
} from "@/lib/types/domain";
import { PLATFORM_STATUSES } from "@/lib/validation/schemas";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminAcoesSociaisPage({ searchParams }: PageProps) {
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();
  const [actionsRes, pillarsRes] = supabase
    ? await Promise.all([
        supabase
          .from("social_actions")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase
          .from("pillars")
          .select("id, title")
          .order("sort_order", { ascending: true }),
      ])
    : [{ data: [] }, { data: [] }];

  const actions = (actionsRes.data ?? []) as SocialActionRecord[];
  const pillars = (pillarsRes.data ?? []) as Pick<PillarRecord, "id" | "title">[];

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-ink bg-surface p-6">
        <h1 className="font-editorial text-3xl font-semibold text-ink">
          Ações sociais e campanhas comunitárias
        </h1>
        <p className="mt-1 text-sm text-muted">
          Registre campanhas solidárias, ações de educação cidadã e iniciativas de
          acolhimento. Informe parceiros e resultados documentados apenas quando
          efetivamente confirmados.
        </p>
        {query.salvo === "1" ? (
          <p role="status" className="mt-3 text-sm font-medium text-success">
            Ação social salva com sucesso.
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
          + Cadastrar nova ação social
        </summary>
        <form action={upsertSocialActionAction} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input name="title" required placeholder="Título da ação" className="editorial-input" />
            <input name="slug" required placeholder="slug-da-acao" className="editorial-input" />
            <select name="stage" defaultValue="planejamento" className="editorial-input">
              {PLATFORM_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {PLATFORM_STATUS_LABELS[st]}
                </option>
              ))}
            </select>
            <select name="pillar_id" defaultValue="" className="editorial-input">
              <option value="">Pilar relacionado (opcional)</option>
              {pillars.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
            <input name="audience" placeholder="Público atendido (opcional)" className="editorial-input" />
            <input name="location" placeholder="Local / comunidade (opcional)" className="editorial-input" />
            <input name="confirmed_partners" placeholder="Parceiros confirmados (opcional)" className="editorial-input sm:col-span-2" />
          </div>
          <textarea name="objective" required rows={2} placeholder="Objetivo da ação" className="editorial-input" />
          <textarea
            name="participation_ways"
            rows={2}
            placeholder="Formas reais de participação (voluntariado, apoio, divulgação...)"
            className="editorial-input"
          />
          <textarea
            name="documented_results"
            rows={2}
            placeholder="Resultados documentados (preencha somente quando houver dados verificados)"
            className="editorial-input"
          />
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" name="is_published" className="h-4 w-4 accent-[#1A1816]" />
            Publicar na página /acoes-sociais
          </label>
          <div>
            <button type="submit" className="btn-primary text-sm">
              Criar ação social
            </button>
          </div>
        </form>
      </details>

      {actions.length === 0 ? (
        <div className="rounded-[12px] border border-border-subtle bg-surface p-8 text-center text-sm text-muted">
          Nenhuma ação social cadastrada ainda. Use o botão acima para incluir uma
          iniciativa em rascunho ou publicada.
        </div>
      ) : (
        actions.map((item) => (
          <form
            key={item.id}
            action={upsertSocialActionAction}
            className="space-y-4 rounded-[12px] border border-border-subtle bg-surface p-6"
          >
            <input type="hidden" name="id" value={item.id} />
            <div className="border-b border-border-subtle pb-3">
              <h2 className="font-editorial text-2xl font-semibold text-ink">
                {item.title}
              </h2>
              <p className="text-xs text-muted">
                Estágio: {PLATFORM_STATUS_LABELS[item.stage]} ·{" "}
                {item.is_published ? "Publicada" : "Rascunho"}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input name="title" required defaultValue={item.title} className="editorial-input" />
              <input name="slug" required defaultValue={item.slug} className="editorial-input" />
              <select name="stage" defaultValue={item.stage} className="editorial-input">
                {PLATFORM_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {PLATFORM_STATUS_LABELS[st]}
                  </option>
                ))}
              </select>
              <select name="pillar_id" defaultValue={item.pillar_id ?? ""} className="editorial-input">
                <option value="">Sem pilar vinculado</option>
                {pillars.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
              <input name="audience" defaultValue={item.audience ?? ""} placeholder="Público" className="editorial-input" />
              <input name="location" defaultValue={item.location ?? ""} placeholder="Local" className="editorial-input" />
              <input
                name="confirmed_partners"
                defaultValue={item.confirmed_partners ?? ""}
                placeholder="Parceiros confirmados"
                className="editorial-input sm:col-span-2"
              />
            </div>

            <textarea name="objective" required rows={2} defaultValue={item.objective} className="editorial-input" />
            <textarea
              name="participation_ways"
              rows={2}
              defaultValue={item.participation_ways}
              placeholder="Formas de participação"
              className="editorial-input"
            />
            <textarea
              name="documented_results"
              rows={2}
              defaultValue={item.documented_results ?? ""}
              placeholder="Resultados documentados (somente dados verificados)"
              className="editorial-input"
            />

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-4">
              <div className="flex flex-wrap items-center gap-5 text-sm">
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" name="is_published" defaultChecked={item.is_published} className="h-4 w-4 accent-[#1A1816]" />
                  Publicada
                </label>
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" name="is_archived" defaultChecked={item.is_archived} className="h-4 w-4 accent-[#1A1816]" />
                  Arquivada
                </label>
                <label className="inline-flex items-center gap-2">
                  Ordem:
                  <input name="sort_order" type="number" defaultValue={item.sort_order} className="editorial-input w-20" />
                </label>
              </div>
              <button type="submit" className="btn-primary text-sm">
                Salvar ação social
              </button>
            </div>
          </form>
        ))
      )}
    </div>
  );
}
