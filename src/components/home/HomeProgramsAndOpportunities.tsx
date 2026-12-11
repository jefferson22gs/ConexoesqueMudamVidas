import Link from "next/link";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { StatusBadge } from "@/components/platform/StatusBadge";
import type { ProgramAreaRecord } from "@/lib/types/domain";

interface HomeProgramsAndOpportunitiesProps {
  programAreas: ProgramAreaRecord[];
}

const CONNECTION_DOORS = [
  {
    eyebrow: "Comunidade",
    title: "Quero participar",
    description:
      "Acompanhe os encontros, as trilhas de desenvolvimento, os projetos literários e as próximas ações do movimento.",
    ctaLabel: "Quero fazer parte",
    href: "/contato?assunto=participar",
  },
  {
    eyebrow: "Alianças",
    title: "Quero ser parceiro",
    description:
      "Empresas, instituições de ensino, editoras, profissionais e organizações sociais interessados em caminhar em conjunto.",
    ctaLabel: "Propor parceria",
    href: "/parcerias#formulario-parceria",
  },
  {
    eyebrow: "Cocriação",
    title: "Quero propor uma iniciativa",
    description:
      "Compartilhe uma ideia de palestra, ação comunitária, exposição ou colaboração alinhada aos seis pilares do movimento.",
    ctaLabel: "Apresentar iniciativa",
    href: "/contato?assunto=iniciativa",
  },
];

export function HomeProgramsAndOpportunities({
  programAreas,
}: HomeProgramsAndOpportunitiesProps) {
  return (
    <>
      {/* 7. CINCO FRENTES DE ATUAÇÃO */}
      <section
        aria-labelledby="frentes-atuacao-heading"
        className="bg-surface py-16 lg:py-24"
      >
        <div className="safe-x mx-auto max-w-[1260px]">
          <EditorialSectionHeader
            eyebrow="Frentes do movimento"
            title="Cinco caminhos de atuação em construção"
            subtitle="Cada frente expressa uma área planejada do movimento, com status transparente e página dedicada."
          />

          <div
            id="frentes-atuacao-heading"
            className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {programAreas.map((area) => (
              <article
                key={area.id}
                className="flex flex-col justify-between rounded-[14px] border border-ink/85 bg-canvas/55 p-5"
              >
                <div>
                  <StatusBadge status={area.status} />
                  <h3 className="mt-3 font-editorial text-2xl font-semibold text-ink">
                    {area.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {area.summary}
                  </p>
                </div>

                <div className="mt-5 pt-2">
                  <Link
                    href={area.href}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-gold-deep transition-colors hover:text-ink"
                  >
                    <span>Conhecer frente</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. OPORTUNIDADES DE CONEXÃO — 3 portas contextualizadas */}
      <section
        aria-labelledby="oportunidades-conexao-heading"
        className="border-t border-border-subtle/80 bg-canvas py-16 lg:py-24"
      >
        <div className="safe-x mx-auto max-w-[1260px]">
          <EditorialSectionHeader
            eyebrow="Oportunidades de conexão"
            title="Escolha como deseja caminhar com a iniciativa"
            subtitle="Cada porta direciona sua mensagem com contexto para nossa equipe responder de forma humana."
          />

          <div
            id="oportunidades-conexao-heading"
            className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3"
          >
            {CONNECTION_DOORS.map((door) => (
              <article
                key={door.href}
                className="flex flex-col justify-between rounded-[14px] border border-ink bg-surface p-6 sm:p-7"
              >
                <div>
                  <p className="text-xs font-semibold tracking-[0.16em] text-gold-deep uppercase">
                    {door.eyebrow}
                  </p>
                  <h3 className="mt-2 font-editorial text-3xl leading-tight font-semibold text-ink">
                    {door.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                    {door.description}
                  </p>
                </div>
                <div className="mt-6">
                  <Link href={door.href} className="btn-primary w-full text-sm">
                    {door.ctaLabel}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
