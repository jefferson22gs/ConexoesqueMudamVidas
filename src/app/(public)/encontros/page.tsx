import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { InquiryForm } from "@/components/InquiryForm";
import { StatusBadge } from "@/components/platform/StatusBadge";
import { isPersistenceConfigured } from "@/lib/env";
import { presentEventAction } from "@/lib/events/event-presenter";
import {
  getPublicBooks,
  getPublicEvents,
  getPublicSections,
} from "@/lib/repositories/content-repository";
import { canonicalFor } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Encontros",
  description:
    "Encontros presenciais e online, palestras, rodas de conversa, histórias de superação e networking do movimento Conexão que Muda Vidas.",
  alternates: canonicalFor("/encontros"),
};

const AUDIENCE_LABELS = {
  mulheres: "Mulheres",
  casais: "Casais",
  geral: "Público geral",
  empreendedores: "Empreendedores",
  estudantes: "Estudantes",
  profissionais: "Profissionais",
} as const;

const ENCOUNTER_FORMATS = [
  {
    title: "Encontros presenciais e online",
    description:
      "Ambientes acolhedores de troca entre mulheres, casais, profissionais, estudantes e empreendedores.",
  },
  {
    title: "Palestras e rodas de conversa",
    description:
      "Diálogos abertos sobre propósito, desenvolvimento humano, educação cidadã e novas possibilidades.",
  },
  {
    title: "Histórias de superação e networking",
    description:
      "Espaços para ouvir vivências reais, ampliar relacionamentos éticos e descobrir colaborações.",
  },
];

export default async function EncontrosPage() {
  const [sections, events, books] = await Promise.all([
    getPublicSections("encontros"),
    getPublicEvents(),
    getPublicBooks(),
  ]);
  const main = sections.main;

  const presentedEvents = events.map((event) => ({
    event,
    action: presentEventAction(event),
  }));

  const upcomingOrActive = presentedEvents.filter(
    ({ action }) => action.kind !== "closed"
  );
  const closedEvents = presentedEvents.filter(
    ({ action }) => action.kind === "closed"
  );

  return (
    <div className="bg-canvas py-14 sm:py-20">
      <div className="safe-x mx-auto max-w-[1260px]">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-3">
              <StatusBadge status="planejamento" />
            </div>
            <EditorialSectionHeader
              align="left"
              headingLevel="h1"
              eyebrow={main?.eyebrow ?? "Encontros"}
              title={
                main?.title ??
                "Encontros presenciais e online para inspirar, aprender e conectar"
              }
              subtitle={main?.subtitle}
            />
            {main?.body ? (
              <div className="mt-4 max-w-[65ch] space-y-3 text-base leading-relaxed text-ink-soft">
                {main.body
                  .split("\n\n")
                  .filter(Boolean)
                  .map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-5">
            <figure className="overflow-hidden rounded-[14px] border border-ink bg-surface">
              <div className="relative aspect-[4/3] w-full bg-sand">
                <Image
                  src={
                    main?.image_url ??
                    "/images/simone-rodrigues-encontro-publico.webp"
                  }
                  alt={
                    main?.image_alt ??
                    "Simone Rodrigues fala ao microfone para participantes de um encontro do movimento"
                  }
                  fill
                  preload
                  fetchPriority="high"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="border-t border-border-subtle px-4 py-2.5 text-xs text-muted">
                Simone Rodrigues em encontro do movimento.
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Formatos previstos */}
        <section
          aria-label="Formatos de encontros"
          className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3"
        >
          {ENCOUNTER_FORMATS.map((item) => (
            <article
              key={item.title}
              className="rounded-[12px] border border-ink bg-surface p-6"
            >
              <h2 className="font-editorial text-2xl font-semibold text-ink">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {item.description}
              </p>
            </article>
          ))}
        </section>

        {/* Agenda confirmada */}
        <section className="mt-14" aria-labelledby="agenda-encontros-heading">
          <h2
            id="agenda-encontros-heading"
            className="font-editorial text-3xl font-semibold text-ink"
          >
            Agenda confirmada
          </h2>

          {upcomingOrActive.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {upcomingOrActive.map(({ event, action }) => (
                <article
                  key={event.id}
                  className="flex flex-col justify-between rounded-[12px] border border-ink bg-surface p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge
                        status={action.hasConfirmedSchedule ? "aberto" : "planejamento"}
                        label={action.statusBadge}
                      />
                      <span className="text-xs font-medium text-muted">
                        {AUDIENCE_LABELS[event.audience_type]}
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
                    ) : action.href ? (
                      <Link href={action.href} className="btn-primary text-sm">
                        {action.label}
                      </Link>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-[12px] border border-border-subtle bg-surface p-6 sm:p-8">
              <p className="font-editorial text-2xl font-semibold text-ink">
                Nenhuma data publicada no momento
              </p>
              <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-muted">
                As datas, formatos e locais dos próximos encontros aparecerão aqui assim
                que forem confirmados. Deixe seu contato abaixo para receber informações
                em primeira mão.
              </p>
            </div>
          )}

          {closedEvents.length > 0 ? (
            <div className="mt-10">
              <h3 className="font-editorial text-2xl font-semibold text-ink">
                Encontros encerrados
              </h3>
              <ul className="mt-4 space-y-3">
                {closedEvents.map(({ event, action }) => (
                  <li
                    key={event.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-border-subtle bg-surface px-5 py-3.5 text-sm"
                  >
                    <div>
                      <Link
                        href={`/eventos/${event.slug}`}
                        className="font-semibold text-ink hover:text-gold-deep"
                      >
                        {event.title}
                      </Link>
                      {action.formattedDateRange ? (
                        <span className="ml-2 text-xs text-muted">
                          ({action.formattedDateRange})
                        </span>
                      ) : null}
                    </div>
                    <StatusBadge status="concluido" label="Evento encerrado" />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        <div id="formulario-encontros" className="mx-auto mt-14 max-w-2xl">
          <InquiryForm
            defaultCategory="encontro"
            books={books}
            sourcePath="/encontros"
            ctaOrigin="pagina_encontros"
            heading="Participar dos próximos encontros"
            description="Informe seu melhor canal de retorno e conte qual formato de encontro mais faz sentido para você."
            submitLabel="Receber informações"
            disclaimer="O envio registra seu interesse em acompanhar a agenda — não constitui inscrição automática nem reserva de vaga."
            isPersistenceConfigured={isPersistenceConfigured()}
          />
        </div>
      </div>
    </div>
  );
}
