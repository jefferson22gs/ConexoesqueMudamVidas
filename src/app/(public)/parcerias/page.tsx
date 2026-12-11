import type { Metadata } from "next";
import Link from "next/link";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { InquiryForm } from "@/components/InquiryForm";
import { StatusBadge } from "@/components/platform/StatusBadge";
import { isPersistenceConfigured } from "@/lib/env";
import {
  getPublicBooks,
  getPublicPartners,
  getPublicPillars,
  getPublicProjects,
  getPublicSections,
} from "@/lib/repositories/content-repository";
import { sanitizeHttpsOnlyUrl } from "@/lib/security/urls";
import { canonicalFor } from "@/lib/seo";
import {
  PARTNERSHIP_TYPE_LABELS,
  type PartnershipType,
} from "@/lib/types/domain";

export const metadata: Metadata = {
  title: "Parcerias e Apoio Institucional",
  description:
    "Conheça as possibilidades de parceria institucional, apoio e patrocínio junto ao movimento Conexão que Muda Vidas.",
  alternates: canonicalFor("/parcerias"),
};

const PARTNERSHIP_AUDIENCES = [
  "Mulheres em busca de desenvolvimento e protagonismo",
  "Empreendedores e pequenos negócios locais",
  "Profissionais e estudantes em transição ou crescimento",
  "Comunidades interessadas em educação cidadã e acolhimento",
];

export default async function ParceriasPage() {
  const [sections, books, partnershipProjects, pillars, confirmedPartners] =
    await Promise.all([
      getPublicSections("parcerias"),
      getPublicBooks(),
      getPublicProjects("parceria"),
      getPublicPillars(),
      getPublicPartners(),
    ]);

  const main = sections.main;
  const partnershipPossibilities = (
    Object.entries(PARTNERSHIP_TYPE_LABELS) as [PartnershipType, string][]
  ).filter(([key]) => key !== "outro");

  return (
    <div className="bg-canvas py-14 sm:py-20">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <EditorialSectionHeader
              align="left"
              headingLevel="h1"
              eyebrow={main?.eyebrow ?? "Parcerias e apoio institucional"}
              title={
                main?.title ?? "Construa conexões e impacto ao lado do movimento"
              }
              subtitle={main?.subtitle}
            />

            {main?.body ? (
              <p className="mt-5 max-w-[65ch] text-base leading-relaxed text-ink-soft">
                {main.body}
              </p>
            ) : null}

            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#formulario-parceria" className="btn-primary">
                Quero ser parceiro
              </a>
              <Link href="/pilares" className="btn-secondary">
                Conhecer os seis pilares
              </Link>
            </div>
          </div>

          <aside className="rounded-[14px] border border-ink bg-surface p-6 sm:p-8 lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
              Públicos alcançados pelo movimento
            </p>
            <div className="mt-2 h-[2px] w-10 bg-gold" aria-hidden="true" />
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-ink-soft">
              {PARTNERSHIP_AUDIENCES.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 border-t border-border-subtle pt-4">
              <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">
                Seis pilares de atuação
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {pillars.map((pillar) => (
                  <Link
                    key={pillar.id}
                    href={`/pilares/${pillar.slug}`}
                    className="rounded-full border border-border-subtle bg-canvas px-3 py-1 text-xs font-medium text-ink transition-colors hover:border-gold hover:text-gold-deep"
                  >
                    {pillar.title}
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {/* Possibilidades de colaboração (não são parcerias confirmadas) */}
        <section
          aria-labelledby="possibilidades-parceria-heading"
          className="mt-14 rounded-[14px] border border-ink bg-surface p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge
              status="planejamento"
              label="Possibilidades de colaboração"
            />
            <span className="text-xs text-muted">
              Abertas a diálogo — cada colaboração é alinhada individualmente
            </span>
          </div>
          <h2
            id="possibilidades-parceria-heading"
            className="mt-3 font-editorial text-3xl font-semibold text-ink"
          >
            Frentes possíveis de parceria e apoio
          </h2>
          <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-ink-soft">
            As categorias abaixo apresentam caminhos em que instituições, empresas e
            profissionais podem colaborar com encontros, conteúdos educativos,
            publicações e ações comunitárias. Nenhuma categoria abaixo representa
            contrato vigente ou parceria já firmada.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {partnershipPossibilities.map(([key, label]) => (
              <div
                key={key}
                className="rounded-[10px] border border-border-subtle bg-canvas/65 p-4"
              >
                <p className="font-editorial text-xl font-semibold text-ink">
                  {label}
                </p>
                <p className="mt-1 text-xs text-muted">
                  Possibilidade de diálogo e alinhamento institucional.
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Parceiros formalmente confirmados (exibidos SOMENTE quando aprovados e is_confirmed = true) */}
        {confirmedPartners.length > 0 ? (
          <section
            aria-labelledby="parceiros-confirmados-heading"
            className="mt-12"
          >
            <h2
              id="parceiros-confirmados-heading"
              className="font-editorial text-3xl font-semibold text-ink"
            >
              Parceiros confirmados
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {confirmedPartners.map((partner) => {
                const safeSite = sanitizeHttpsOnlyUrl(partner.website_url);
                return (
                  <article
                    key={partner.id}
                    className="rounded-[12px] border border-ink bg-surface p-6"
                  >
                    <p className="text-xs font-semibold tracking-[0.14em] text-gold-deep uppercase">
                      {PARTNERSHIP_TYPE_LABELS[partner.category]}
                    </p>
                    <h3 className="mt-1.5 font-editorial text-2xl font-semibold text-ink">
                      {partner.name}
                    </h3>
                    {partner.description ? (
                      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                        {partner.description}
                      </p>
                    ) : null}
                    {safeSite ? (
                      <div className="mt-4">
                        <a
                          href={safeSite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-semibold text-gold-deep underline underline-offset-4 hover:text-ink"
                        >
                          Visitar site →
                        </a>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </section>
        ) : null}

        {partnershipProjects.length > 0 ? (
          <section className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {partnershipProjects.map((item) => (
              <article
                key={item.id}
                className="rounded-[12px] border border-ink bg-surface p-6"
              >
                <StatusBadge status={item.project_state} />
                <h2 className="mt-2 font-editorial text-2xl font-semibold text-ink">
                  <Link
                    href={`/projetos/${item.slug}`}
                    className="hover:text-gold-deep"
                  >
                    {item.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {item.summary}
                </p>
              </article>
            ))}
          </section>
        ) : null}

        <div id="formulario-parceria" className="mt-14 max-w-2xl">
          <InquiryForm
            defaultCategory="parceria"
            books={books}
            sourcePath="/parcerias"
            ctaOrigin="pagina_parcerias"
            heading="Apresentar proposta de parceria"
            description="Informe sua organização, a categoria de colaboração desejada e como prefere receber retorno."
            submitLabel="Quero ser parceiro"
            disclaimer="O envio registra uma proposta inicial para conversa — não gera contrato, vínculo jurídico, valores ou compromisso automático."
            showOrganizationField
            showPartnershipType
            isPersistenceConfigured={isPersistenceConfigured()}
          />
        </div>
      </div>
    </div>
  );
}
