import Link from "next/link";
import { upsertOpportunityAction } from "@/app/admin/platform-actions";
import { requireRoleOrRedirect } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  MODERATION_STATUS_LABELS,
  OPPORTUNITY_KIND_LABELS,
  type OpportunityRecord,
  type PillarRecord,
} from "@/lib/types/domain";
import { MODERATION_STATUSES, OPPORTUNITY_KINDS } from "@/lib/validation/schemas";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminOportunidadesPage({ searchParams }: PageProps) {
  await requireRoleOrRedirect(["owner", "admin"]);
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();

  const [opportunitiesRes, pillarsRes] = supabase
    ? await Promise.all([
        supabase
          .from("opportunities")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase
          .from("pillars")
          .select("id, title")
          .order("sort_order", { ascending: true }),
      ])
    : [{ data: [] }, { data: [] }];

  const opportunities = (opportunitiesRes.data ?? []) as OpportunityRecord[];
  const pillars = (pillarsRes.data ?? []) as Pick<PillarRecord, "id" | "title">[];

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-ink bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-editorial text-3xl font-semibold text-ink">
              Empreendedorismo e oportunidades (moderação)
            </h1>
            <p className="mt-1 text-sm text-muted">
              Apenas oportunidades com moderação <strong>Aprovada</strong> e{" "}
              <strong>Publicada</strong> aparecem na página{" "}
              <Link href="/empreendedorismo" className="underline">
                /empreendedorismo
              </Link>
              . Indicações enviadas pelo formulário chegam em{" "}
              <Link
                href="/admin/contatos?category=empreendedorismo"
                className="font-semibold text-gold-deep underline"
              >
                Contatos de empreendedorismo
              </Link>
              .
            </p>
          </div>
        </div>
        {query.salvo === "1" ? (
          <p role="status" className="mt-3 text-sm font-medium text-success">
            Oportunidade salva com sucesso.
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
          + Cadastrar oportunidade ou negócio para moderação
        </summary>
        <form action={upsertOpportunityAction} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input name="title" required placeholder="Título do negócio ou iniciativa" className="editorial-input" />
            <input name="slug" required placeholder="slug-da-oportunidade" className="editorial-input" />
            <select name="kind" defaultValue="colaboracao" className="editorial-input">
              {OPPORTUNITY_KINDS.map((k) => (
                <option key={k} value={k}>
                  {OPPORTUNITY_KIND_LABELS[k]}
                </option>
              ))}
            </select>
            <select name="moderation_status" defaultValue="em_triagem" className="editorial-input">
              {MODERATION_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {MODERATION_STATUS_LABELS[st]}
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
            <input name="external_url" type="url" placeholder="Link externo oficial (https://...)" className="editorial-input" />
            <input
              name="source_inquiry_id"
              placeholder="ID do contato de origem (UUID opcional)"
              className="editorial-input sm:col-span-2 font-mono text-sm"
            />
          </div>
          <textarea name="summary" required rows={3} placeholder="Resumo editorial moderado" className="editorial-input" />
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" name="is_published" className="h-4 w-4 accent-[#1A1816]" />
            Publicar (só fica visível ao público se moderação = Aprovada)
          </label>
          <div>
            <button type="submit" className="btn-primary text-sm">
              Criar registro
            </button>
          </div>
        </form>
      </details>

      {opportunities.length === 0 ? (
        <div className="rounded-[12px] border border-border-subtle bg-surface p-8 text-center text-sm text-muted">
          Nenhuma oportunidade cadastrada ainda.
        </div>
      ) : (
        opportunities.map((opp) => (
          <form
            key={opp.id}
            action={upsertOpportunityAction}
            className="space-y-4 rounded-[12px] border border-border-subtle bg-surface p-6"
          >
            <input type="hidden" name="id" value={opp.id} />
            <div className="border-b border-border-subtle pb-3">
              <h2 className="font-editorial text-2xl font-semibold text-ink">
                {opp.title}
              </h2>
              <p className="text-xs text-muted">
                {OPPORTUNITY_KIND_LABELS[opp.kind]} · Moderação:{" "}
                {MODERATION_STATUS_LABELS[opp.moderation_status]} ·{" "}
                {opp.is_published && opp.moderation_status === "aprovada"
                  ? "Visível ao público"
                  : "Não visível ao público"}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input name="title" required defaultValue={opp.title} className="editorial-input" />
              <input name="slug" required defaultValue={opp.slug} className="editorial-input" />
              <select name="kind" defaultValue={opp.kind} className="editorial-input">
                {OPPORTUNITY_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {OPPORTUNITY_KIND_LABELS[k]}
                  </option>
                ))}
              </select>
              <select name="moderation_status" defaultValue={opp.moderation_status} className="editorial-input">
                {MODERATION_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {MODERATION_STATUS_LABELS[st]}
                  </option>
                ))}
              </select>
              <select name="pillar_id" defaultValue={opp.pillar_id ?? ""} className="editorial-input">
                <option value="">Sem pilar</option>
                {pillars.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
              <input name="external_url" type="url" defaultValue={opp.external_url ?? ""} placeholder="Link externo (https://...)" className="editorial-input" />
              <input
                name="source_inquiry_id"
                defaultValue={opp.source_inquiry_id ?? ""}
                placeholder="UUID do contato de origem (opcional)"
                className="editorial-input sm:col-span-2 font-mono text-sm"
              />
            </div>

            <textarea name="summary" required rows={3} defaultValue={opp.summary} className="editorial-input" />

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-4">
              <div className="flex flex-wrap items-center gap-5 text-sm">
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" name="is_published" defaultChecked={opp.is_published} className="h-4 w-4 accent-[#1A1816]" />
                  Publicada
                </label>
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" name="is_archived" defaultChecked={opp.is_archived} className="h-4 w-4 accent-[#1A1816]" />
                  Arquivada
                </label>
                <label className="inline-flex items-center gap-2">
                  Ordem:
                  <input name="sort_order" type="number" defaultValue={opp.sort_order} className="editorial-input w-20" />
                </label>
              </div>
              <button type="submit" className="btn-primary text-sm">
                Salvar oportunidade
              </button>
            </div>
          </form>
        ))
      )}
    </div>
  );
}
