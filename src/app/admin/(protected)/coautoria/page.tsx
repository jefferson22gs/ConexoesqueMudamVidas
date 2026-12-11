import Link from "next/link";
import { saveCoautoriaConfigAction } from "@/app/admin/platform-actions";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ContentSectionRecord } from "@/lib/types/domain";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function linesFromMetadata(value: unknown): string {
  if (!Array.isArray(value)) return "";
  return value.filter((v): v is string => typeof v === "string").join("\n");
}

export default async function AdminCoautoriaPage({ searchParams }: PageProps) {
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();

  const { data } = supabase
    ? await supabase
        .from("content_sections")
        .select("*")
        .eq("page_key", "coautoria")
        .eq("section_key", "main")
        .maybeSingle()
    : { data: null };

  const section = data as ContentSectionRecord | null;

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-ink bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-editorial text-3xl font-semibold text-ink">
              Proposta editorial — Livro coletivo &amp; coautoria
            </h1>
            <p className="mt-1 text-sm text-muted">
              Edite o texto institucional, as seis partes propostas, a estrutura sugerida
              de capítulo e o fluxo de interesse exibidos em{" "}
              <Link href="/coautoria" className="underline">
                /coautoria
              </Link>
              .
            </p>
          </div>
          <Link
            href="/admin/contatos?category=coautoria"
            className="btn-secondary text-sm"
          >
            Ver interessados em coautoria
          </Link>
        </div>

        {query.salvo === "1" ? (
          <p role="status" className="mt-3 text-sm font-medium text-success">
            Proposta de coautoria atualizada com sucesso.
          </p>
        ) : null}
        {typeof query.erro === "string" ? (
          <p role="alert" className="mt-3 text-sm font-medium text-danger">
            {query.erro}
          </p>
        ) : null}
      </div>

      {section ? (
        <form
          action={saveCoautoriaConfigAction}
          className="space-y-4 rounded-[12px] border border-border-subtle bg-surface p-6"
        >
          <input type="hidden" name="id" value={section.id} />
          <input type="hidden" name="sort_order" value={section.sort_order} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-muted uppercase">
                Etiqueta (eyebrow)
              </label>
              <input
                name="eyebrow"
                defaultValue={section.eyebrow ?? ""}
                className="editorial-input mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted uppercase">
                Título da obra coletiva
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
              Subtítulo de trabalho
            </label>
            <input
              name="subtitle"
              defaultValue={section.subtitle ?? ""}
              className="editorial-input mt-1"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted uppercase">
              Apresentação institucional (separe parágrafos com linha em branco)
            </label>
            <textarea
              name="body"
              rows={5}
              defaultValue={section.body}
              className="editorial-input mt-1"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-muted uppercase">
              Estrutura em seis partes (uma parte por linha)
            </label>
            <textarea
              name="parts_lines"
              rows={6}
              defaultValue={linesFromMetadata(section.metadata?.parts)}
              className="editorial-input mt-1 font-mono text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-muted uppercase">
                Proposta de estrutura de capítulo (um item por linha)
              </label>
              <textarea
                name="structure_lines"
                rows={7}
                defaultValue={linesFromMetadata(section.metadata?.chapter_structure)}
                className="editorial-input mt-1 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted uppercase">
                Fluxo de manifestação de interesse (um passo por linha)
              </label>
              <textarea
                name="flow_lines"
                rows={7}
                defaultValue={linesFromMetadata(section.metadata?.flow)}
                className="editorial-input mt-1 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-4">
            <div className="flex flex-wrap items-center gap-5 text-sm">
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
            <button type="submit" className="btn-primary text-sm">
              Salvar proposta de coautoria
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-[12px] border border-border-subtle bg-surface p-8 text-sm text-muted">
          Seção <code>coautoria/main</code> ainda não encontrada no banco. Execute o
          script de seed inicial (<code>npm run db:seed</code>) após aplicar as
          migrations.
        </div>
      )}
    </div>
  );
}
