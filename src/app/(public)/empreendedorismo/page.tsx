import type { Metadata } from "next";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { InquiryForm } from "@/components/InquiryForm";
import { StatusBadge } from "@/components/platform/StatusBadge";
import { isPersistenceConfigured } from "@/lib/env";
import {
  getPublicBooks,
  getPublicOpportunities,
  getPublicSections,
} from "@/lib/repositories/content-repository";
import { sanitizeHttpsOnlyUrl } from "@/lib/security/urls";
import { canonicalFor } from "@/lib/seo";
import { OPPORTUNITY_KIND_LABELS } from "@/lib/types/domain";

export const metadata: Metadata = {
  title: "Empreendedorismo",
  description:
    "Iniciativas, rede de pequenos negócios, feiras, exposições e oportunidades moderadas no movimento Conexão que Muda Vidas.",
  alternates: canonicalFor("/empreendedorismo"),
};

export default async function EmpreendedorismoPage() {
  const [sections, opportunities, books] = await Promise.all([
    getPublicSections("empreendedorismo"),
    getPublicOpportunities(),
    getPublicBooks(),
  ]);
  const main = sections.main;
  const paragraphs = (main?.body ?? "").split("\n\n").filter(Boolean);

  return (
    <div className="bg-canvas py-14 sm:py-20">
      <div className="safe-x mx-auto max-w-[1120px]">
        <div className="mb-3">
          <StatusBadge status="planejamento" />
        </div>
        <EditorialSectionHeader
          align="left"
          headingLevel="h1"
          eyebrow={main?.eyebrow ?? "Empreendedorismo e rede"}
          title={
            main?.title ??
            "Visibilidade, colaboração e caminhos para empreender com propósito"
          }
          subtitle={main?.subtitle}
        />

        <div className="mt-5 max-w-[66ch] space-y-4 text-base leading-relaxed text-ink-soft">
          {paragraphs.map((text, idx) => (
            <p key={idx}>{text}</p>
          ))}
        </div>

        <div
          role="note"
          className="mt-6 max-w-[66ch] rounded-[12px] border border-gold bg-surface px-5 py-4 text-sm leading-relaxed text-ink"
        >
          <strong className="font-semibold">Publicação moderada:</strong> toda indicação
          de negócio, feira ou colaboração passa por triagem editorial antes de eventual
          exibição. A plataforma não atua como marketplace transacional, bolsa garantida
          de vagas nem realiza cobranças automáticas.
        </div>

        <section
          className="mt-12"
          aria-labelledby="oportunidades-empreendedorismo-heading"
        >
          <h2
            id="oportunidades-empreendedorismo-heading"
            className="font-editorial text-3xl font-semibold text-ink"
          >
            Iniciativas e oportunidades aprovadas
          </h2>

          {opportunities.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {opportunities.map((item) => {
                const safeExternal = sanitizeHttpsOnlyUrl(item.external_url);
                return (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between rounded-[12px] border border-ink bg-surface p-6"
                  >
                    <div>
                      <StatusBadge
                        status="aberto"
                        label={OPPORTUNITY_KIND_LABELS[item.kind]}
                      />
                      <h3 className="mt-3 font-editorial text-2xl font-semibold text-ink">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">
                        {item.summary}
                      </p>
                    </div>
                    {safeExternal ? (
                      <div className="mt-5">
                        <a
                          href={safeExternal}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary text-sm"
                        >
                          Conhecer iniciativa
                        </a>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-5 rounded-[12px] border border-border-subtle bg-surface p-6 sm:p-8">
              <p className="font-editorial text-2xl font-semibold text-ink">
                Rede em estruturação
              </p>
              <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-muted">
                As feiras, exposições e oportunidades de pequenos negócios serão
                publicadas nesta vitrine após curadoria e aprovação no painel. Você já
                pode indicar sua iniciativa pelo formulário abaixo.
              </p>
            </div>
          )}
        </section>

        <div id="formulario-empreendedorismo" className="mt-14 max-w-2xl">
          <InquiryForm
            defaultCategory="empreendedorismo"
            books={books}
            sourcePath="/empreendedorismo"
            ctaOrigin="pagina_empreendedorismo"
            heading="Indicar oportunidade ou iniciativa empreendedora"
            description="Apresente brevemente seu negócio, feira, exposição ou proposta de colaboração para avaliação da equipe."
            submitLabel="Enviar indicação"
            showOrganizationField
            disclaimer="O envio registra sua indicação para triagem humana e não garante publicação automática."
            isPersistenceConfigured={isPersistenceConfigured()}
          />
        </div>
      </div>
    </div>
  );
}
