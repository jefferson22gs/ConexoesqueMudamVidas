import type { Metadata } from "next";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { InquiryForm } from "@/components/InquiryForm";
import { StatusBadge } from "@/components/platform/StatusBadge";
import { isPersistenceConfigured } from "@/lib/env";
import {
  getPublicBooks,
  getPublicSections,
  getPublicSocialActions,
} from "@/lib/repositories/content-repository";
import { canonicalFor } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Ações Sociais",
  description:
    "Campanhas solidárias, educação cidadã, palestras informativas e acolhimento comunitário do movimento Conexão que Muda Vidas.",
  alternates: canonicalFor("/acoes-sociais"),
};

export default async function AcoesSociaisPage() {
  const [sections, actions, books] = await Promise.all([
    getPublicSections("acoes-sociais"),
    getPublicSocialActions(),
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
          eyebrow={main?.eyebrow ?? "Impacto comunitário"}
          title={
            main?.title ??
            "Ações sociais, educação cidadã e acolhimento com transparência"
          }
          subtitle={main?.subtitle}
        />

        <div className="mt-5 max-w-[66ch] space-y-4 text-base leading-relaxed text-ink-soft">
          {paragraphs.map((text, idx) => (
            <p key={idx}>{text}</p>
          ))}
        </div>

        <section className="mt-12" aria-labelledby="acoes-publicadas-heading">
          <h2
            id="acoes-publicadas-heading"
            className="font-editorial text-3xl font-semibold text-ink"
          >
            Campanhas e ações registradas
          </h2>

          {actions.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {actions.map((action) => (
                <article
                  key={action.id}
                  className="flex flex-col justify-between rounded-[12px] border border-ink bg-surface p-6"
                >
                  <div>
                    <StatusBadge status={action.stage} />
                    <h3 className="mt-3 font-editorial text-2xl font-semibold text-ink">
                      {action.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                      {action.objective}
                    </p>

                    <dl className="mt-4 space-y-1.5 text-xs text-muted">
                      {action.audience ? (
                        <div>
                          <dt className="inline font-semibold text-ink">Público: </dt>
                          <dd className="inline">{action.audience}</dd>
                        </div>
                      ) : null}
                      {action.location ? (
                        <div>
                          <dt className="inline font-semibold text-ink">Local: </dt>
                          <dd className="inline">{action.location}</dd>
                        </div>
                      ) : null}
                      {action.confirmed_partners ? (
                        <div>
                          <dt className="inline font-semibold text-ink">
                            Parceiros confirmados:{" "}
                          </dt>
                          <dd className="inline">{action.confirmed_partners}</dd>
                        </div>
                      ) : null}
                      {action.participation_ways ? (
                        <div>
                          <dt className="inline font-semibold text-ink">
                            Como participar:{" "}
                          </dt>
                          <dd className="inline">{action.participation_ways}</dd>
                        </div>
                      ) : null}
                    </dl>

                    {action.documented_results ? (
                      <div className="mt-4 rounded-lg border border-border-subtle bg-canvas/70 p-3 text-xs leading-relaxed text-ink">
                        <strong className="font-semibold">
                          Resultados documentados:
                        </strong>{" "}
                        {action.documented_results}
                      </div>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-[12px] border border-border-subtle bg-surface p-6 sm:p-8">
              <p className="font-editorial text-2xl font-semibold text-ink">
                Ações comunitárias em planejamento
              </p>
              <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-muted">
                As campanhas solidárias, palestras informativas e ações de acolhimento
                serão exibidas aqui com objetivo, local, parceiros confirmados e formas
                de participação assim que definidas. Não exibimos contadores ou
                resultados sem documentação verificada.
              </p>
            </div>
          )}
        </section>

        <div id="formulario-acoes-sociais" className="mt-14 max-w-2xl">
          <InquiryForm
            defaultCategory="voluntariado"
            books={books}
            sourcePath="/acoes-sociais"
            ctaOrigin="pagina_acoes_sociais"
            heading="Quero colaborar como voluntário(a) ou apoiador(a)"
            description="Compartilhe como gostaria de contribuir em futuras campanhas solidárias, palestras informativas ou ações comunitárias."
            submitLabel="Registrar interesse em colaborar"
            disclaimer="O envio registra seu interesse para conversa futura — não solicita doações financeiras nem documentos nesta etapa."
            isPersistenceConfigured={isPersistenceConfigured()}
          />
        </div>
      </div>
    </div>
  );
}
