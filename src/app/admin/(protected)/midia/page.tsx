import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { MediaAssetRecord } from "@/lib/types/domain";
import { MediaUploadClient } from "./MediaUploadClient";

export default async function AdminMidiaPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = supabase
    ? await supabase
        .from("media_assets")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100)
    : { data: [] };

  const assets = (data ?? []) as MediaAssetRecord[];

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-ink bg-surface p-6">
        <h1 className="font-editorial text-3xl font-semibold text-ink">
          Biblioteca de mídia
        </h1>
        <p className="mt-1 text-sm text-muted">
          Envie capas oficiais, retratos autorizados e imagens de projetos. Imagens
          marcadas como privadas ficam no bucket protegido <code>private-media</code>.
        </p>
      </div>

      <MediaUploadClient />

      <section className="rounded-[12px] border border-border-subtle bg-surface p-6">
        <h2 className="font-editorial text-2xl font-semibold text-ink">
          Arquivos cadastrados
        </h2>
        {assets.length === 0 ? (
          <p className="mt-3 text-sm text-muted">
            Nenhuma mídia enviada para o Supabase Storage ainda. As capas iniciais já
            estão versionadas localmente em <code>public/images/</code>.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {assets.map((asset) => (
              <article
                key={asset.id}
                className="rounded-[10px] border border-border-subtle bg-canvas/60 p-4 text-sm"
              >
                <p className="font-semibold text-ink">{asset.alt_text || asset.storage_path}</p>
                <p className="mt-1 text-xs text-muted">
                  Bucket: <code>{asset.bucket}</code> ·{" "}
                  {asset.is_public ? "Pública" : "Privada"}
                </p>
                {asset.public_url ? (
                  <p className="mt-2 break-all rounded bg-surface p-2 font-mono text-xs text-ink">
                    {asset.public_url}
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
