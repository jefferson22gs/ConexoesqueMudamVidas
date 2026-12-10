import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { InquiryForm } from "@/components/InquiryForm";
import { isPersistenceConfigured } from "@/lib/env";
import { presentEventAction } from "@/lib/events/event-presenter";
import {
  getPublicBooks,
  getPublicEvents,
  getPublicSections,
} from "@/lib/repositories/content-repository";

export const metadata: Metadata = {
  title: "Eventos e Encontros",
  description:
    "Encontros para mulheres e eventos para casais (com casal convidado parceiro) organizados por Conexões que Mudam Vidas.",
  alternates: { canonical: "/eventos" },
};

const AUDIENCE_LABELS = {
  mulheres: "Encontros para mulheres",
  casais: "Eventos para casais",
  geral: "Encontro aberto",
} as const;

export default async function EventosPage() {
  const [sections, events, books] = await Promise.all([
    getPublicSections("eventos"),
    getPublicEvents(),
    getPublicBooks(),
  ]);
  const main = sections.main;

  return (
    <div className="bg-canvas py-14 sm:py-20">
      <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <EditorialSectionHeader
              align="left"
              headingLevel="h1"
              eyebrow={main?.eyebrow ?? "Encontros e eventos"}
              title={main?.title ?? "Espaços pensados para mulheres e para casais"}
              subtitle={main?.subtitle}
            />
            {main?.body ? (
              <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-ink-soft">
                {main.body}
              </p>
            ) : null}
          </div>

          {main?.image_url ? (
            <div className="lg:col-span-5">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] border border-ink bg-sand">
                <Image
                  src={main.image_url}
                  alt={main.image_alt ?? "Xícaras de cerâmica em ambiente acolhedor"}
                  fill
                  preload
                  fetchPriority="high"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
            </div>
          ) : null}
        </div>

        {/* Distinção explícita entre Mulheres e Casais (com casal convidado parceiro) */}
        <section
          aria-label="Frentes de encontros"
          className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2"
        >
          <article className="rounded-[14px] border border-ink bg-surface p-6 sm:p-8">
            <p className="text-xs font-semibold tracking-[0.16em] text-gold-deep uppercase">
              Frente 1
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-ink">
              Encontros para mulheres
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-soft">
              Momentos pensados para troca de histórias, escuta acolhedora e novas
              conexões entre mulheres, com organização de Conexões que Mudam Vidas com
              Simone Rodrigues.
            </p>
            <div className="mt-5">
              <Link
                href="/contato?interesse=evento_mulheres&cta=eventos_card_mulheres"
                className="btn-secondary text-sm"
              >
                Tenho interesse (Mulheres)
              </Link>
            </div>
          </article>

          <article className="rounded-[14px] border border-ink bg-surface p-6 sm:p-8">
            <p className="text-xs font-semibold tracking-[0.16em] text-gold-deep uppercase">
              Frente 2 · Com casal convidado
            </p>
            <h2 className="mt-2 font-editorial text-3xl font-semibold text-ink">
              Eventos para casais
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-soft">
              Encontros dedicados a casais, planejados com a participação de um casal
              convidado parceiro. Os detalhes de participação e nomes convidados serão
              divulgados na página de cada evento confirmado.
            </p>
            <div className="mt-5">
              <Link
                href="/contato?interesse=evento_casais&cta=eventos_card_casais"
                className="btn-secondary text-sm"
              >
                Tenho interesse (Casais)
              </Link>
            </div>
          </article>
        </section>

        {/* Agenda real — exibida apenas quando houver eventos publicados e verificados */}
        <section className="mt-14" aria-labelledby="agenda-eventos-heading">
          <h2
            id="agenda-eventos-heading"
            className="font-editorial text-3xl font-semibold text-ink"
          >
            Agenda de encontros
          </h2>

          {events.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {events.map((event) => {
                const action = presentEventAction(event);
                return (
                  <article
                    key={event.id}
                    className="flex flex-col justify-between rounded-[12px] border border-ink bg-surface p-6"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-gold bg-canvas px-3 py-1 text-xs font-semibold text-gold-deep">
                          {AUDIENCE_LABELS[event.audience_type]}
                        </span>
                        <span className="text-xs font-medium text-muted">
                          {action.statusBadge}
                        </span>
                      </div>

                      <h3 className="mt-3 font-editorial text-2xl font-semibold text-ink">
                        <Link
                          href={`/eventos/${event.slug}`}
                          className="hover:text-gold-deep"
                        >
                          {event.title}
                        </Link>
                      </h3>

                      {action.formattedDateRange ? (
                        <p className="mt-2 text-sm font-medium text-ink">
                          {action.formattedDateRange}
                        </p>
                      ) : (
                        <p className="mt-2 text-sm text-muted">
                          Data e local em definição
                        </p>
                      )}

                      {event.city || event.venue ? (
                        <p className="mt-1 text-sm text-muted">
                          {[event.venue, event.city].filter(Boolean).join(" · ")}
                        </p>
                      ) : null}

                      <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                        {event.description}
                      </p>

                      <dl className="mt-4 space-y-1 text-xs text-muted">
                        <div>
                          <dt className="inline font-semibold text-ink">Organização: </dt>
                          <dd className="inline">{event.organizer}</dd>
                        </div>
                        {event.guests ? (
                          <div>
                            <dt className="inline font-semibold text-ink">Convidados: </dt>
                            <dd className="inline">{event.guests}</dd>
                          </div>
                        ) : null}
                      </dl>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link
                        href={`/eventos/${event.slug}`}
                        className="btn-secondary text-sm"
                      >
                        Ver detalhes
                      </Link>
                      {action.kind === "external_registration" && action.href ? (
                        <a
                          href={action.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary text-sm"
                        >
                          {action.label}
                        </a>
                      ) : action.kind !== "closed" && action.href ? (
                        <Link href={action.href} className="btn-primary text-sm">
                          {action.label}
                        </Link>
                      ) : (
                        <span className="inline-flex min-h-[44px] items-center rounded-[10px] border border-border-subtle bg-canvas px-4 text-sm text-muted">
                          {action.label}
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-5 rounded-[12px] border border-border-subtle bg-surface p-6 sm:p-8">
              <p className="font-editorial text-2xl font-semibold text-ink">
                Nenhuma data publicada no momento
              </p>
              <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-muted">
                As datas e os locais dos próximos encontros para mulheres e eventos para
                casais aparecerão aqui assim que forem confirmados. Enquanto isso, você
                pode deixar seu contato abaixo para saber das novidades em primeira mão.
              </p>
            </div>
          )}
        </section>

        <div id="formulario-eventos" className="mx-auto mt-14 max-w-2xl">
          <InquiryForm
            defaultCategory="evento_mulheres"
            allowCategoryChange
            books={books}
            sourcePath="/eventos"
            ctaOrigin="pagina_eventos"
            heading="Tenho interesse nos encontros"
            description="Escolha se prefere informações sobre encontros para mulheres ou eventos para casais e informe seu canal de retorno."
            submitLabel="Tenho interesse"
            isPersistenceConfigured={isPersistenceConfigured()}
          />
        </div>
      </div>
    </div>
  );
}
