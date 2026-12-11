import Link from "next/link";
import { upsertPartnerAction } from "@/app/admin/platform-actions";
import { requireRoleOrRedirect } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PARTNERSHIP_TYPE_LABELS, type PartnerRecord } from "@/lib/types/domain";
import { PARTNERSHIP_TYPES } from "@/lib/validation/schemas";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminParceirosPage({ searchParams }: PageProps) {
  await requireRoleOrRedirect(["owner", "admin"]);
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();

  const { data } = supabase
    ? await supabase
        .from("partners")
        .select("*")
        .order("sort_order", { ascending: true })
    : { data: [] };

  const partners = (data ?? []) as PartnerRecord[];

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-ink bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-editorial text-3xl font-semibold text-ink">
              Parceiros institucionais confirmados
            </h1>
            <p className="mt-1 text-sm text-muted">
              Cadastre aqui apenas organizações com parceria formalmente acordada.
              Propostas recebidas e negociações em aberto ficam no funil de contatos.
            </p>
          </div>
          <Link
            href="/admin/contatos?category=parceria"
            className="btn-secondary text-sm"
          >
            Ver funil de leads de parceria
          </Link>
        </div>
        {query.salvo === "1" ? (
          <p role="status" className="mt-3 text-sm font-medium text-success">
            Parceiro salvo com sucesso.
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
          + Cadastrar parceiro confirmado
        </summary>
        <form action={upsertPartnerAction} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input name="name" required placeholder="Nome da instituição ou empresa" className="editorial-input" />
            <select name="category" defaultValue="outro" className="editorial-input">
              {PARTNERSHIP_TYPES.map((type) => (
                <option key={type} value={type}>
                  {PARTNERSHIP_TYPE_LABELS[type]}
                </option>
              ))}
            </select>
            <input name="website_url" type="url" placeholder="Site oficial (https://...)" className="editorial-input" />
            <input name="logo_url" placeholder="URL do logotipo autorizado (opcional)" className="editorial-input" />
          </div>
          <textarea name="description" rows={2} placeholder="Resumo da colaboração confirmada" className="editorial-input" />
          <div className="space-y-2 rounded-[10px] border border-border-subtle bg-canvas p-4 text-sm">
            <label className="flex items-start gap-2.5">
              <input type="checkbox" name="is_confirmed" className="mt-0.5 h-4 w-4 accent-[#1A1816]" />
              <span>
                <strong>Parceria confirmada</strong> — Marque apenas parceria
                formalmente confirmada e com uso de nome/logo autorizado.
              </span>
            </label>
            <label className="flex items-start gap-2.5">
              <input type="checkbox" name="is_published" className="mt-0.5 h-4 w-4 accent-[#1A1816]" />
              <span>Publicar na página /parcerias (exige também Parceria confirmada)</span>
            </label>
          </div>
          <button type="submit" className="btn-primary text-sm">
            Criar parceiro
          </button>
        </form>
      </details>

      {partners.length === 0 ? (
        <div className="rounded-[12px] border border-border-subtle bg-surface p-8 text-center text-sm text-muted">
          Nenhum parceiro confirmado cadastrado ainda. A página pública exibe apenas
          possibilidades de colaboração até haver parcerias confirmadas.
        </div>
      ) : (
        partners.map((partner) => (
          <form
            key={partner.id}
            action={upsertPartnerAction}
            className="space-y-4 rounded-[12px] border border-border-subtle bg-surface p-6"
          >
            <input type="hidden" name="id" value={partner.id} />
            <div className="border-b border-border-subtle pb-3">
              <h2 className="font-editorial text-2xl font-semibold text-ink">
                {partner.name}
              </h2>
              <p className="text-xs text-muted">
                {PARTNERSHIP_TYPE_LABELS[partner.category]} ·{" "}
                {partner.is_confirmed && partner.is_published
                  ? "Confirmado e visível ao público"
                  : "Privado / aguardando confirmação"}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input name="name" required defaultValue={partner.name} className="editorial-input" />
              <select name="category" defaultValue={partner.category} className="editorial-input">
                {PARTNERSHIP_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {PARTNERSHIP_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
              <input name="website_url" type="url" defaultValue={partner.website_url ?? ""} placeholder="Site (https://...)" className="editorial-input" />
              <input name="logo_url" defaultValue={partner.logo_url ?? ""} placeholder="URL do logo autorizado" className="editorial-input" />
            </div>

            <textarea name="description" rows={2} defaultValue={partner.description} className="editorial-input" />

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-4">
              <div className="flex flex-wrap items-center gap-5 text-sm">
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" name="is_confirmed" defaultChecked={partner.is_confirmed} className="h-4 w-4 accent-[#1A1816]" />
                  Parceria formalmente confirmada
                </label>
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" name="is_published" defaultChecked={partner.is_published} className="h-4 w-4 accent-[#1A1816]" />
                  Publicado
                </label>
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" name="is_archived" defaultChecked={partner.is_archived} className="h-4 w-4 accent-[#1A1816]" />
                  Arquivado
                </label>
                <label className="inline-flex items-center gap-2">
                  Ordem:
                  <input name="sort_order" type="number" defaultValue={partner.sort_order} className="editorial-input w-20" />
                </label>
              </div>
              <button type="submit" className="btn-primary text-sm">
                Salvar parceiro
              </button>
            </div>
          </form>
        ))
      )}
    </div>
  );
}
