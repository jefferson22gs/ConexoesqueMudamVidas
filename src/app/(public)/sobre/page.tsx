import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { JsonLd } from "@/components/JsonLd";
import { getSiteUrl } from "@/lib/env";
import {
  getPublicSections,
  getPublicSiteSettings,
} from "@/lib/repositories/content-repository";

export const metadata: Metadata = {
  title: "Sobre",
  description:
    "Conheça a proposta editorial de Conexões que Mudam Vidas, com Simone Rodrigues.",
  alternates: { canonical: "/sobre" },
};

export default async function SobrePage() {
  const [settings, sections] = await Promise.all([
    getPublicSiteSettings(),
    getPublicSections("sobre"),
  ]);
  const main = sections.main;
  const paragraphs = (main?.body ?? "").split("\n\n").filter(Boolean);
  const siteUrl = getSiteUrl();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: "Simone Rodrigues",
          url: `${siteUrl}/sobre`,
          description: settings.tagline,
        }}
      />

      <section className="bg-canvas py-14 sm:py-20">
        <div className="mx-auto grid max-w-[1260px] grid-cols-1 items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <EditorialSectionHeader
              align="left"
              headingLevel="h1"
              eyebrow={main?.eyebrow ?? settings.brand_signature}
              title={
                main?.title ??
                "Um espaço para reunir livros, mentorias e novos encontros"
              }
              subtitle={main?.subtitle}
            />

            <div className="mt-6 max-w-[65ch] space-y-4 text-base leading-relaxed text-ink-soft">
              {paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/livros" className="btn-primary">
                Explorar os livros
              </Link>
              <Link href="/contato" className="btn-secondary">
                Entrar em contato
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            {main?.image_url ? (
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[14px] border border-ink bg-surface">
                <Image
                  src={main.image_url}
                  alt={main.image_alt ?? "Retrato autorizado de Simone Rodrigues"}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
            ) : (
              <aside className="rounded-[14px] border border-ink bg-surface p-8">
                <p className="text-xs font-semibold tracking-[0.2em] text-gold-deep uppercase">
                  {settings.brand_signature}
                </p>
                <div className="mt-2.5 h-[2px] w-12 bg-gold" aria-hidden="true" />
                <p className="mt-5 font-editorial text-3xl leading-snug font-semibold text-ink">
                  {settings.brand_name}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Obra autoral, participação em projetos de coautoria, mentorias
                  vinculadas a cada livro, palestras, encontros para mulheres e eventos
                  para casais com participação de casal convidado.
                </p>
                <div className="mt-6 border-t border-border-subtle pt-4">
                  <p className="text-xs text-muted">
                    Espaço reservado para retrato editorial autorizado de Simone
                    Rodrigues, configurável pelo painel administrativo.
                  </p>
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
