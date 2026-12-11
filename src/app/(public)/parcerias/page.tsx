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
import { PARTNERSHIP_TYPES } from "@/lib/validation/schemas";

export const metadata: Metadata = {
  title: "Seja parceiro",
  description:
    "Conheça as formas de colaborar com o movimento Conexão que Muda Vidas: parceria institucional, patrocínio ou apoio e colaboração voluntária.",
  alternates: canonicalFor("/parcerias"),
};

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(val: string | string[] | undefined): string | null {
  if (typeof val === "string") return val;
  if (Array.isArray(val) && val.length > 0) return val[0] ?? null;
  return null;
}

const PARTNERSHIP_AUDIENCES = [
  "Mulheres em busca de desenvolvimento e protagonismo",
  "Empreendedores e pequenos negócios locais",
  "Profissionais e estudantes em transição ou crescimento",
  "Comunidades interessadas em educação cidadã e acolhimento",
];

const COLLABORATION_PATHS = [
  {
    eyebrow: "Alianças",
    title: "Parceria institucional",
    description:
      "Para instituições de ensino, organizações sociais, profissionais e empresas que queiram cocriar encontros, conteúdos educativos ou ações comunitárias.",
    note: null,
    href: "/parcerias#formulario-parceria",
    cta: "Propor parceria",
  },
  {
    eyebrow: "Apoio e sustentabilidade",
    title: "Patrocínio ou apoio",
    description:
      "Para empresas interessadas em apoiar encontros, publicações ou ações de impacto ligadas aos seis pilares do movimento.",
    note: "Contrapartidas e valores são alinhados individualmente; nada é contratado pelo site.",
    href: "/parcerias?tipo=patrocinio#formulario-parceria",
    cta: "Conversar sobre patrocínio",
  },
  {
    eyebrow: "Participação cidadã",
    title: "Colaboração voluntária",
    description:
      "Para profissionais e voluntários que queiram contribuir com tempo, escuta e conhecimento em encontros e ações sociais.",
    note: null,
    href: "/contato?assunto=voluntariado",
    cta: "Quero colaborar como voluntário(a)",
  },
] as const;

export default async function ParceriasPage({ searchParams }: PageProps) {
  const [query, sections, books, partnershipProjects, pillars, confirmedPartners] =
    await Promise.all([
      searchParams,
      getPublicSections("parcerias"),
      getPublicBooks(),
      getPublicProjects("parceria"),
      getPublicPillars(),
      getPublicPartners(),
    ]);

  const rawTipo = firstParam(query.tipo);
  const selectedType: PartnershipType | null =
    rawTipo && (PARTNERSHIP_TYPES as readonly string[]).includes(rawTipo)
      ? (rawTipo as PartnershipType)
      : null;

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
              eyebrow={main?.eyebrow ?? "Seja parceiro"}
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

        {/* Três caminhos claros de colaboração */}
        <section
          aria-labelledby="como-colaborar-heading"
          className="mt-14"
        >
          <EditorialSectionHeader
            align="left"
            eyebrow="Formas de colaboração"
            title="Como você quer colaborar?"
            subtitle="Escolha o caminho que melhor corresponde à sua organização ou disponibilidade para direcionar sua conversa."
          />
          <h2 id="como-colaborar-heading" className="sr-only">
            Como você quer colaborar?
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {COLLABORATION_PATHS.map((path) => (
              <article
                key={path.title}
                className="flex flex-col justify-between rounded-[14px] border border-ink bg-surface p-6 sm:p-7"
              >
                <div>
                  <p className="text-xs font-semibold tracking-[0.16em] text-gold-deep uppercase">
                    {path.eyebrow}
                  </p>
                  <div className="mt-2 h-[2px] w-10 bg-gold" aria-hidden="true" />
                  <h3 className="mt-4 font-editorial text-3xl leading-tight font-semibold text-ink">
                    {path.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                    {path.description}
                  </p>
                  {path.note ? (
                    <p className="mt-3 rounded-[10px] border border-gold/60 bg-canvas px-3.5 py-2.5 text-xs leading-relaxed text-ink-soft">
                      {path.note}
                    </p>
                  ) : null}
                </div>

                <div className="mt-6">
                  <Link
                    href={path.href}
                    className="btn-primary w-full text-center text-sm"
                  >
                    {path.cta}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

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
            key={selectedType ?? "padrao"}
            defaultCategory="parceria"
            books={books}
            sourcePath="/parcerias"
            ctaOrigin={
              selectedType
                ? `pagina_parcerias_${selectedType}`
                : "pagina_parcerias"
            }
            heading={
              selectedType === "patrocinio"
                ? "Conversar sobre patrocínio ou apoio"
                : "Apresentar proposta de parceria"
            }
            description="Informe sua organização, a categoria de colaboração desejada e como prefere receber retorno."
            submitLabel="Quero ser parceiro"
            disclaimer="O envio registra uma proposta inicial para conversa — não gera contrato, vínculo jurídico, valores ou compromisso automático."
            showOrganizationField
            showPartnershipType
            defaultPartnershipType={selectedType}
            isPersistenceConfigured={isPersistenceConfigured()}
          />
        </div>
      </div>
    </div>
  );
}
