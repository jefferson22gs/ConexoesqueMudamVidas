import Link from "next/link";
import { upsertPillarAction } from "@/app/admin/platform-actions";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { PILLAR_ICON_KEYS } from "@/lib/validation/schemas";
import type { PillarIconKey, PillarRecord } from "@/lib/types/domain";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const ICON_LABELS: Record<PillarIconKey, string> = {
  balanca: "Balança (Direito e cidadania)",
  conexao: "Conexão (Networking e parcerias)",
  vitrine: "Vitrine (Empreendedorismo)",
  estrela: "Estrela (Empoderamento)",
  broto: "Broto (Crescimento pessoal)",
  maos: "Mãos (Transformação social)",
};

export default async function AdminPilaresPage({ searchParams }: PageProps) {
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data } = supabase
    ? await supabase
        .from("pillars")
        .select("*")
        .order("sort_order", { ascending: true })
    : { data: [] };

  const pillars = (data ?? []) as PillarRecord[];

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-ink bg-surface p-6">
        <h1 className="font-editorial text-3xl font-semibold text-ink">
          Pilares do movimento
        </h1>
        <p className="mt-1 text-sm text-muted">
          Gerencie os seis pilares institucionais, seus ícones discretos, mídia opcional,
          notas de escopo (como a orientação cidadã sem consultoria jurídica individual)
          e ordenação pública.
        </p>
        {query.salvo === "1" ? (
          <p role="status" className="mt-3 text-sm font-medium text-success">
            Pilar salvo com sucesso.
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
          + Adicionar novo pilar
        </summary>
        <form action={upsertPillarAction} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input name="title" required placeholder="Título do pilar" className="editorial-input" />
            <input name="slug" required placeholder="slug-do-pilar" className="editorial-input" />
            <select name="icon_key" defaultValue="conexao" className="editorial-input">
              {PILLAR_ICON_KEYS.map((key) => (
                <option key={key} value={key}>
                  {ICON_LABELS[key]}
                </option>
              ))}
            </select>
            <input
              name="sort_order"
              type="number"
              defaultValue={pillars.length + 1}
              placeholder="Ordem"
              className="editorial-input"
            />
            <input name="image_url" placeholder="Imagem opcional (/images/... ou https://...)" className="editorial-input" />
            <input name="image_alt" placeholder="Texto alternativo da imagem" className="editorial-input" />
          </div>
          <textarea
            name="short_description"
            required
            rows={2}
            placeholder="Descrição curta exibida nos cartões"
            className="editorial-input"
          />
          <textarea
            name="body"
            rows={4}
            placeholder="Texto detalhado da página /pilares/[slug]"
            className="editorial-input"
          />
          <textarea
            name="disclaimer"
            rows={2}
            placeholder="Aviso de escopo opcional (ex.: educação cidadã, sem consultoria jurídica individual)"
            className="editorial-input"
          />
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" name="is_published" className="h-4 w-4 accent-[#1A1816]" />
            Publicar no site
          </label>
          <div>
            <button type="submit" className="btn-primary text-sm">
              Criar pilar
            </button>
          </div>
        </form>
      </details>

      {pillars.map((pillar) => (
        <form
          key={pillar.id}
          action={upsertPillarAction}
          className="space-y-4 rounded-[12px] border border-border-subtle bg-surface p-6"
        >
          <input type="hidden" name="id" value={pillar.id} />

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
            <div>
              <h2 className="font-editorial text-2xl font-semibold text-ink">
                {pillar.title}
              </h2>
              <p className="text-xs text-muted">
                /pilares/{pillar.slug} · {pillar.is_published ? "Publicado" : "Rascunho"}
              </p>
            </div>
            {pillar.is_published ? (
              <Link
                href={`/pilares/${pillar.slug}`}
                className="btn-gold min-h-[38px] px-3 py-1.5 text-xs"
              >
                Ver página pública
              </Link>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-muted uppercase">Título</label>
              <input name="title" required defaultValue={pillar.title} className="editorial-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted uppercase">Slug</label>
              <input name="slug" required defaultValue={pillar.slug} className="editorial-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted uppercase">Ícone</label>
              <select name="icon_key" defaultValue={pillar.icon_key} className="editorial-input mt-1">
                {PILLAR_ICON_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {ICON_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted uppercase">Ordem</label>
              <input name="sort_order" type="number" defaultValue={pillar.sort_order} className="editorial-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted uppercase">Imagem (URL opcional)</label>
              <input name="image_url" defaultValue={pillar.image_url ?? ""} className="editorial-input mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted uppercase">Texto alternativo</label>
              <input name="image_alt" defaultValue={pillar.image_alt ?? ""} className="editorial-input mt-1" />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted uppercase">Descrição curta</label>
            <textarea
              name="short_description"
              required
              rows={2}
              defaultValue={pillar.short_description}
              className="editorial-input mt-1"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted uppercase">Texto completo</label>
            <textarea
              name="body"
              rows={4}
              defaultValue={pillar.body}
              className="editorial-input mt-1"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted uppercase">
              Nota de escopo / aviso transparente (opcional)
            </label>
            <textarea
              name="disclaimer"
              rows={2}
              defaultValue={pillar.disclaimer ?? ""}
              className="editorial-input mt-1"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-4">
            <div className="flex flex-wrap items-center gap-5 text-sm">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  name="is_published"
                  defaultChecked={pillar.is_published}
                  className="h-4 w-4 accent-[#1A1816]"
                />
                Publicado
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  name="is_archived"
                  defaultChecked={pillar.is_archived}
                  className="h-4 w-4 accent-[#1A1816]"
                />
                Arquivado
              </label>
            </div>
            <button type="submit" className="btn-primary text-sm">
              Salvar pilar
            </button>
          </div>
        </form>
      ))}
    </div>
  );
}
