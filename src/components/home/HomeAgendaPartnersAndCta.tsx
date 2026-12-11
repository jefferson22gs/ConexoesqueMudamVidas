import Link from "next/link";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { StatusBadge } from "@/components/platform/StatusBadge";
import { presentEventAction } from "@/lib/events/event-presenter";
import type {
  ContentSectionRecord,
  EventRecord,
  SocialActionRecord,
} from "@/lib/types/domain";

interface HomeAgendaPartnersAndCtaProps {
  events: EventRecord[];
  socialActions: SocialActionRecord[];
  finalCta?: ContentSectionRecord;
}

const PARTNERSHIP_POSSIBILITIES = [
  "Instituições de ensino",
  "Área jurídica e educação cidadã",
  "Saúde e psicologia",
  "Empreendedorismo e negócios",
  "Editoras e livrarias",
  "Empresas patrocinadoras",
  "Organizações sociais",
];

export function HomeAgendaPartnersAndCta({
  events,
  socialActions,
  finalCta,
}: HomeAgendaPartnersAndCtaProps) {
  const upcomingEvents = events.filter((ev) => {
    const presented = presentEventAction(ev);
    return presented.hasConfirmedSchedule && presented.kind !== "closed";
  });

  const activeSocialActions = socialActions.filter(
    (action) => action.stage === "aberto" || action.stage === "em_andamento"
  );

  const hasConfirmedAgenda =
    upcomingEvents.length > 0 || activeSocialActions.length > 0;

  return (
    <>
      {/* 9. PRÓXIMOS EVENTOS E AÇÕES — somente itens confirmados e publicados */}
      <section
        aria-labelledby="agenda-acoes-heading"
        className="border-t border-border-subtle/80 bg-surface py-16 lg:py-24"
      >
        <div className="safe-x mx-auto max-w-[1260px]">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <EditorialSectionHeader
                align="left"
                eyebrow="Agenda e ações"
                title="Próximos encontros e iniciativas"
                subtitle="Datas, locais e campanhas aparecem aqui somente quando confirmados e publicados."
              />
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/encontros" className="btn-primary text-sm">
                  Ver encontros
                </Link>
                <Link href="/acoes-sociais" className="btn-secondary text-sm">
                  Ver ações sociais
                </Link>
              </div>
            </div>

            <div id="agenda-acoes-heading" className="lg:col-span-7">
              {hasConfirmedAgenda ? (
                <div className="space-y-4">
                  {upcomingEvents.slice(0, 3).map((ev) => {
                    const presented = presentEventAction(ev);
                    return (
                      <article
                        key={ev.id}
                        className="rounded-[12px] border border-ink bg-canvas/55 p-5"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status="aberto" label={presented.statusBadge} />
                          {presented.formattedDateRange ? (
                            <span className="text-xs font-semibold text-gold-deep">
                              {presented.formattedDateRange}
                            </span>
                          ) : null}
                        </div>
                        <h3 className="mt-2 font-editorial text-2xl font-semibold text-ink">
                          {ev.title}
                        </h3>
                        {ev.city || ev.venue ? (
                          <p className="mt-1 text-sm text-muted">
                            {[ev.venue, ev.city].filter(Boolean).join(" · ")}
                          </p>
                        ) : null}
                        <div className="mt-4">
                          <Link
                            href={`/eventos/${ev.slug}`}
                            className="text-sm font-semibold text-ink underline decoration-gold underline-offset-4 hover:text-gold-deep"
                          >
                            Ver detalhes do encontro
                          </Link>
                        </div>
                      </article>
                    );
                  })}

                  {activeSocialActions.slice(0, 2).map((action) => (
                    <article
                      key={action.id}
                      className="rounded-[12px] border border-ink bg-canvas/55 p-5"
                    >
                      <StatusBadge status={action.stage} />
                      <h3 className="mt-2 font-editorial text-2xl font-semibold text-ink">
                        {action.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-muted">{action.objective}</p>
                      <div className="mt-4">
                        <Link
                          href="/acoes-sociais"
                          className="text-sm font-semibold text-ink underline decoration-gold underline-offset-4 hover:text-gold-deep"
                        >
                          Saiba como participar
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="rounded-[14px] border border-border-subtle bg-canvas p-6 sm:p-8">
                  <StatusBadge status="planejamento" label="Agenda em preparação" />
                  <h3 className="mt-3 font-editorial text-2xl font-semibold text-ink sm:text-3xl">
                    Novas datas e ações serão anunciadas assim que confirmadas
                  </h3>
                  <p className="mt-2.5 max-w-[56ch] text-sm leading-relaxed text-muted sm:text-base">
                    No momento, ainda não há datas ou campanhas abertas com calendário
                    fechado. Registre seu contato para receber avisos assim que novos
                    encontros e ações comunitárias forem publicados.
                  </p>
                  <div className="mt-6">
                    <Link
                      href="/contato?assunto=encontro"
                      className="btn-primary text-sm"
                    >
                      Receba informações
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 10. PARCERIAS — convite aberto sem logos fictícios */}
      <section
        aria-labelledby="home-parcerias-heading"
        className="border-t border-border-subtle/80 bg-canvas/70 py-16 lg:py-20"
      >
        <div className="safe-x mx-auto max-w-[1260px]">
          <div className="rounded-[16px] border border-ink bg-surface p-7 sm:p-10">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
                  Parcerias e apoio institucional
                </p>
                <div className="mt-2 h-[2px] w-10 bg-gold" aria-hidden="true" />
                <h2
                  id="home-parcerias-heading"
                  className="mt-4 font-editorial text-3xl leading-tight font-semibold text-ink sm:text-4xl"
                >
                  Apoie ou construa uma colaboração com o movimento
                </h2>
                <p className="mt-3 max-w-[58ch] text-sm leading-relaxed text-ink-soft sm:text-base">
                  Convidamos empresas, instituições de ensino, profissionais, editoras e
                  organizações sociais a dialogarem sobre possibilidades de apoio,
                  encontros, projetos editoriais e ações comunitárias.
                </p>
              </div>

              <div className="lg:col-span-5">
                <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">
                  Possibilidades de colaboração em estudo
                </p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {PARTNERSHIP_POSSIBILITIES.map((area) => (
                    <li
                      key={area}
                      className="rounded-full border border-border-subtle bg-canvas px-3 py-1 text-xs font-medium text-ink"
                    >
                      {area}
                    </li>
                  ))}
                </ul>
                <div className="mt-6">
                  <Link href="/parcerias" className="btn-primary text-sm">
                    Quero ser parceiro
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 11. MANIFESTO REDUZIDO + CTA FINAL (faixa areia com curva e caneta dourada) */}
      <section className="relative overflow-hidden border-t border-gold/55 bg-sand/75 py-16 lg:py-20">
        <svg
          viewBox="0 0 1280 220"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id="goldPenBody" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#B8862E" />
              <stop offset="48%" stopColor="#E8C46E" />
              <stop offset="100%" stopColor="#A87A22" />
            </linearGradient>
            <linearGradient id="goldPenHighlight" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFF4D1" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#A87A22" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <path
            d="M470 172 C590 172, 650 74, 756 96 C842 114, 898 150, 992 86"
            stroke="#D6A441"
            strokeWidth="1.6"
            opacity="0.88"
          />
          <circle cx="776" cy="99" r="3.6" fill="#D6A441" />

          <g className="hidden md:block" transform="translate(992, 86) rotate(-28)">
            <ellipse cx="96" cy="14" rx="90" ry="6" fill="#2D241F" fillOpacity="0.12" />
            <path
              d="M0 0 L30 -7 L30 7 Z"
              fill="url(#goldPenBody)"
              stroke="#805713"
              strokeWidth="0.8"
            />
            <line x1="2" y1="0" x2="22" y2="0" stroke="#5C3D0A" strokeWidth="0.9" />
            <circle cx="20" cy="0" r="1.4" fill="#5C3D0A" />
            <rect x="30" y="-7.5" width="7" height="15" rx="1.5" fill="#805713" />
            <rect x="37" y="-8" width="4" height="16" rx="1" fill="#F2D78C" />
            <rect
              x="41"
              y="-8.5"
              width="250"
              height="17"
              rx="4"
              fill="url(#goldPenBody)"
              stroke="#805713"
              strokeWidth="0.7"
            />
            <rect
              x="44"
              y="-6"
              width="244"
              height="3.2"
              rx="1.5"
              fill="url(#goldPenHighlight)"
            />
          </g>
        </svg>

        <div className="safe-x relative z-10 mx-auto flex max-w-[1260px] flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-[56ch]">
            <p className="text-xs font-semibold tracking-[0.2em] text-ink uppercase">
              {finalCta?.eyebrow ?? "Faça parte do movimento"}
            </p>
            <div className="mt-2 h-[2px] w-10 bg-gold" aria-hidden="true" />
            <h2 className="mt-4 font-editorial text-3xl leading-[1.08] font-semibold text-ink sm:text-4xl lg:text-[2.85rem]">
              {finalCta?.title ?? "Uma conexão pode despertar um sonho."}
            </h2>
            <p className="mt-2.5 text-base text-ink-soft">
              {finalCta?.subtitle ??
                "Uma oportunidade pode mudar uma trajetória e uma história pode inspirar uma geração."}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-3 md:pt-14">
            <Link
              href={finalCta?.cta_primary_href ?? "/contato"}
              className="btn-primary min-w-[190px]"
            >
              {finalCta?.cta_primary_label ?? "Fale com o movimento"}
            </Link>
            <Link
              href={finalCta?.cta_secondary_href ?? "/contato?assunto=participar"}
              className="btn-secondary"
            >
              {finalCta?.cta_secondary_label ?? "Faça parte"}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
