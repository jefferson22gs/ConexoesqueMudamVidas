import { saveContentSectionAction } from "@/app/admin/actions";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ContentSectionRecord } from "@/lib/types/domain";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminPalestrasPage({ searchParams }: PageProps) {
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data } = supabase
    ? await supabase
        .from("content_sections")
        .select("*")
        .eq("page_key", "palestras")
        .eq("section_key", "main")
        .maybeSingle()
    : { data: null };

  const section = data as ContentSectionRecord | null;
  const themes = Array.isArray(section?.metadata?.themes)
    ? (section.metadata.themes as string[]).join("\n")
    : "";

  return (
    <div className="rounded-[12px] border border-ink bg-surface p-6 sm:p-8">
      <h1 className="font-editorial text-3xl font-semibold text-ink">
        Palestras e temas confirmados
      </h1>
      <p className="mt-1 text-sm text-muted">
        Atualize a apresentação da página /palestras e cadastre um tema confirmado por
        linha assim que definidos pela cliente.
      </p>

      {query.salvo === "1" ? (
        <p role="status" className="mt-3 text-sm font-medium text-success">
          Conteúdo de palestras salvo com sucesso.
        </p>
      ) : null}

      {section ? (
        <form action={saveContentSectionAction} className="mt-6 space-y-4">
          <input type="hidden" name="id" value={section.id} />
          <input type="hidden" name="redirect_to" value="/admin/palestras" />
          <input type="hidden" name="is_visible" value="on" />
          <input type="hidden" name="is_published" value="on" />
          <input type="hidden" name="sort_order" value={section.sort_order} />

          <div>
            <label className="text-sm font-semibold text-ink">Título da página</label>
            <input name="title" required defaultValue={section.title} className="editorial-input mt-1" />
          </div>
          <div>
            <label className="text-sm font-semibold text-ink">Subtítulo</label>
            <input name="subtitle" defaultValue={section.subtitle ?? ""} className="editorial-input mt-1" />
          </div>
          <div>
            <label className="text-sm font-semibold text-ink">Apresentação</label>
            <textarea name="body" rows={4} defaultValue={section.body} className="editorial-input mt-1" />
          </div>
          <div>
            <label className="text-sm font-semibold text-ink">
              Temas reais confirmados (um por linha — deixe vazio enquanto não houver)
            </label>
            <textarea
              name="themes_lines"
              rows={5}
              defaultValue={themes}
              placeholder="Escreva um tema confirmado por linha..."
              className="editorial-input mt-1"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-semibold text-ink">Imagem (/images/...)</label>
              <input name="image_url" defaultValue={section.image_url ?? ""} className="editorial-input mt-1" />
            </div>
            <div>
              <label className="text-sm font-semibold text-ink">Texto alternativo</label>
              <input name="image_alt" defaultValue={section.image_alt ?? ""} className="editorial-input mt-1" />
            </div>
          </div>
          <button type="submit" className="btn-primary text-sm">
            Salvar página de palestras
          </button>
        </form>
      ) : (
        <p className="mt-4 text-sm text-muted">
          Execute o seed inicial para carregar a seção editável de palestras.
        </p>
      )}
    </div>
  );
}
