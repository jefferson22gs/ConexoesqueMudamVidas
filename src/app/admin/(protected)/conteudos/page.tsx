import Link from "next/link";
import { saveContentSectionAction } from "@/app/admin/actions";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ContentSectionRecord } from "@/lib/types/domain";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const PAGE_LABELS: Record<string, string> = {
  home: "Início",
  sobre: "Sobre",
  pilares: "Pilares",
  literatura: "Literatura",
  mentorias: "Mentorias",
  palestras: "Palestras",
  encontros: "Encontros",
  empreendedorismo: "Empreendedorismo",
  "acoes-sociais": "Ações sociais",
  coautoria: "Coautoria",
  projetos: "Projetos",
  parcerias: "Seja parceiro",
};

const SECTION_LABELS: Record<string, string> = {
  hero: "Abertura",
  manifesto: "Manifesto",
  final_cta: "Chamada final",
  main: "Bloco principal",
  missao: "Missão",
  visao: "Visão",
  valores: "Valores (um por linha)",
  idealizadora: "Idealizadora — biografia e foto",
};

export default async function AdminConteudosPage({ searchParams }: PageProps) {
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data } = supabase
    ? await supabase
        .from("content_sections")
        .select("*")
        .order("page_key", { ascending: true })
        .order("sort_order", { ascending: true })
    : { data: [] };

  const sections = (data ?? []) as ContentSectionRecord[];

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-ink bg-surface p-6">
        <h1 className="font-editorial text-3xl font-semibold text-ink">
          Textos e seções das páginas
        </h1>
        <p className="mt-1 text-sm text-muted">
          Edite textos de Início, Sobre (missão, visão, valores, biografia e foto da
          idealizadora), pilares, literatura, mentorias, encontros, empreendedorismo,
          ações sociais, coautoria e Seja parceiro, altere a ordem ou oculte uma seção
          temporariamente.
        </p>
        <p className="mt-3 rounded-[10px] border border-gold/60 bg-canvas px-4 py-2.5 text-xs leading-relaxed text-ink-soft">
          <strong className="text-ink">Dica para fotografias:</strong> Para trocar uma
          foto, envie-a em{" "}
          <Link
            href="/admin/midia"
            className="font-semibold text-gold-deep underline underline-offset-4 hover:text-ink"
          >
            Mídias (/admin/midia)
          </Link>
          , copie a URL pública e cole no campo Imagem.
        </p>
        {query.salvo === "1" ? (
          <p role="status" className="mt-3 text-sm font-medium text-success">
            Seção atualizada com sucesso.
          </p>
        ) : null}
        {typeof query.erro === "string" ? (
          <p role="alert" className="mt-3 text-sm font-medium text-danger">
            {query.erro}
          </p>
        ) : null}
      </div>

      {sections.map((section) => {
        const pageLabel = PAGE_LABELS[section.page_key] ?? section.page_key;
        const sectionLabel =
          SECTION_LABELS[section.section_key] ?? section.section_key;

        return (
          <form
            key={section.id}
            action={saveContentSectionAction}
            className="space-y-4 rounded-[12px] border border-border-subtle bg-surface p-6"
          >
            <input type="hidden" name="id" value={section.id} />
            <input type="hidden" name="redirect_to" value="/admin/conteudos" />

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-ink">
                  {pageLabel} — {sectionLabel}
                </h2>
                <p className="text-xs text-muted">
                  Chave interna: {section.page_key}/{section.section_key}
                </p>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="is_visible"
                    defaultChecked={section.is_visible}
                    className="h-4 w-4 accent-[#1A1816]"
                  />
                  Visível
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="is_published"
                    defaultChecked={section.is_published}
                    className="h-4 w-4 accent-[#1A1816]"
                  />
                  Publicado
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="text-xs font-semibold text-muted uppercase">
                  Linha superior (eyebrow)
                </label>
                <input
                  name="eyebrow"
                  defaultValue={section.eyebrow ?? ""}
                  className="editorial-input mt-1"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-muted uppercase">
                  Título principal
                </label>
                <input
                  name="title"
                  required
                  defaultValue={section.title}
                  className="editorial-input mt-1"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-muted uppercase">
                Subtítulo
              </label>
              <input
                name="subtitle"
                defaultValue={section.subtitle ?? ""}
                className="editorial-input mt-1"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-muted uppercase">
                Texto (separe parágrafos com uma linha em branco)
              </label>
              <textarea
                name="body"
                rows={4}
                defaultValue={section.body}
                className="editorial-input mt-1"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-muted uppercase">
                  Botão principal (texto / link)
                </label>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <input
                    name="cta_primary_label"
                    placeholder="Rótulo"
                    defaultValue={section.cta_primary_label ?? ""}
                    className="editorial-input"
                  />
                  <input
                    name="cta_primary_href"
                    placeholder="/caminho ou https://"
                    defaultValue={section.cta_primary_href ?? ""}
                    className="editorial-input"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted uppercase">
                  Botão secundário (texto / link)
                </label>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <input
                    name="cta_secondary_label"
                    placeholder="Rótulo secundário"
                    defaultValue={section.cta_secondary_label ?? ""}
                    className="editorial-input"
                  />
                  <input
                    name="cta_secondary_href"
                    placeholder="/caminho ou https://"
                    defaultValue={section.cta_secondary_href ?? ""}
                    className="editorial-input"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-muted uppercase">
                Imagem (URL pública ou /images/...)
              </label>
              <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  name="image_url"
                  placeholder="/images/..."
                  defaultValue={section.image_url ?? ""}
                  className="editorial-input"
                />
                <input
                  name="image_alt"
                  placeholder="Texto alternativo"
                  defaultValue={section.image_alt ?? ""}
                  className="editorial-input"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2">
              <label className="flex items-center gap-2 text-sm">
                Ordem:
                <input
                  name="sort_order"
                  type="number"
                  min={0}
                  defaultValue={section.sort_order}
                  className="editorial-input w-24"
                />
              </label>
              <button type="submit" className="btn-primary text-sm">
                Salvar bloco
              </button>
            </div>
          </form>
        );
      })}
    </div>
  );
}
