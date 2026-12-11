import { saveSiteSettingsAction } from "@/app/admin/actions";
import { requireRoleOrRedirect } from "@/lib/auth/require-admin";
import { APPROVED_SITE_SETTINGS } from "@/lib/content/approved-seed";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { SiteSettingsRecord } from "@/lib/types/domain";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminIdentidadePage({ searchParams }: PageProps) {
  await requireRoleOrRedirect(["owner", "admin"]);
  const query = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data } = supabase
    ? await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle()
    : { data: null };

  const settings = (data ?? APPROVED_SITE_SETTINGS) as SiteSettingsRecord;
  const saved = query.salvo === "1";
  const erro = typeof query.erro === "string" ? query.erro : null;

  return (
    <div className="rounded-[12px] border border-ink bg-surface p-6 sm:p-8">
      <h1 className="font-editorial text-3xl font-semibold text-ink">
        Identidade, marca e canais de contato
      </h1>
      <p className="mt-1 text-sm text-muted">
        Alterações salvas aqui atualizam o cabeçalho, rodapé, WhatsApp e metadados SEO
        em todo o site.
      </p>

      {saved ? (
        <div
          role="status"
          className="mt-4 rounded-[10px] border border-success/50 bg-[#F2F8F4] px-4 py-3 text-sm text-success"
        >
          Alterações salvas e publicadas com sucesso.
        </div>
      ) : null}
      {erro ? (
        <div
          role="alert"
          className="mt-4 rounded-[10px] border border-danger/50 bg-[#FFF5F5] px-4 py-3 text-sm text-danger"
        >
          {erro}
        </div>
      ) : null}

      <form action={saveSiteSettingsAction} className="mt-6 space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="brand_name" className="text-sm font-semibold text-ink">
              Nome da marca
            </label>
            <input
              id="brand_name"
              name="brand_name"
              required
              defaultValue={settings.brand_name}
              className="editorial-input mt-1"
            />
          </div>
          <div>
            <label htmlFor="brand_signature" className="text-sm font-semibold text-ink">
              Assinatura
            </label>
            <input
              id="brand_signature"
              name="brand_signature"
              required
              defaultValue={settings.brand_signature}
              className="editorial-input mt-1"
            />
          </div>
        </div>

        <div>
          <label htmlFor="tagline" className="text-sm font-semibold text-ink">
            Frase de apoio da marca
          </label>
          <input
            id="tagline"
            name="tagline"
            required
            defaultValue={settings.tagline}
            className="editorial-input mt-1"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contact_email" className="text-sm font-semibold text-ink">
              E-mail público (opcional)
            </label>
            <input
              id="contact_email"
              name="contact_email"
              type="email"
              defaultValue={settings.contact_email ?? ""}
              className="editorial-input mt-1"
            />
          </div>
          <div>
            <label htmlFor="whatsapp_number" className="text-sm font-semibold text-ink">
              WhatsApp internacional (ex.: 5511999999999)
            </label>
            <input
              id="whatsapp_number"
              name="whatsapp_number"
              defaultValue={settings.whatsapp_number ?? ""}
              placeholder="Deixe vazio para ocultar o botão"
              className="editorial-input mt-1"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="whatsapp_default_message"
            className="text-sm font-semibold text-ink"
          >
            Mensagem inicial do WhatsApp
          </label>
          <input
            id="whatsapp_default_message"
            name="whatsapp_default_message"
            required
            defaultValue={settings.whatsapp_default_message}
            className="editorial-input mt-1"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="instagram_url" className="text-sm font-semibold text-ink">
              Instagram (https://...)
            </label>
            <input
              id="instagram_url"
              name="instagram_url"
              type="url"
              defaultValue={settings.instagram_url ?? ""}
              className="editorial-input mt-1"
            />
          </div>
          <div>
            <label htmlFor="youtube_url" className="text-sm font-semibold text-ink">
              YouTube (https://...)
            </label>
            <input
              id="youtube_url"
              name="youtube_url"
              type="url"
              defaultValue={settings.youtube_url ?? ""}
              className="editorial-input mt-1"
            />
          </div>
          <div>
            <label htmlFor="linkedin_url" className="text-sm font-semibold text-ink">
              LinkedIn (https://...)
            </label>
            <input
              id="linkedin_url"
              name="linkedin_url"
              type="url"
              defaultValue={settings.linkedin_url ?? ""}
              className="editorial-input mt-1"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-border-subtle pt-4">
          <div>
            <label htmlFor="seo_title" className="text-sm font-semibold text-ink">
              Título padrão para buscadores (SEO)
            </label>
            <input
              id="seo_title"
              name="seo_title"
              required
              defaultValue={settings.seo_title}
              className="editorial-input mt-1"
            />
          </div>
          <div>
            <label htmlFor="seo_description" className="text-sm font-semibold text-ink">
              Descrição padrão para buscadores (SEO)
            </label>
            <textarea
              id="seo_description"
              name="seo_description"
              rows={3}
              required
              defaultValue={settings.seo_description}
              className="editorial-input mt-1"
            />
          </div>
        </div>

        <button type="submit" className="btn-primary">
          Salvar identidade
        </button>
      </form>
    </div>
  );
}
