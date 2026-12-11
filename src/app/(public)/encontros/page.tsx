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
  title: "Encontros",
  description:
    "Encontros presenciais e online, palestras, rodas de conversa e networking do movimento Conexão que Muda Vidas.",
};

const AUDIENCE_LABELS = {
  mulheres: "Mulheres",
  casais: "Casais",
  geral: "Público geral",
  empreendedores: "Empreendedores",
  estudantes: "Estudantes",
  profissionais: "Profissionais",
} as const;

export default async function EncontrosPage() {
  const [sections, events, books] = await Promise.all([
    getPublicSections("encontros"),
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
              eyebrow={main?.eyebrow ?? "Encontros"}
              title={main?.title ?? "Espaços de diálogo, troca e novas conexões"}
              subtitle={main?.subtitle}
            />
            {main?.body ? (
              <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-ink-soft">
                {main.body}
              </p>
            ) : null}
          </div>

          <div className="lg:col-span-5">
            <figure className="overflow-hidden rounded-[14px] border border-ink bg-surface">
              <div className="relative aspect-[4/3] w-full bg-sand">
                <Image
                  src="/images/simone-rodrigues-encontro-publico.webp"
                  alt="Simone Rodrigues fala ao microfone para participantes de um encontro do movimento"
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

        <section className="mt-14" aria-labelledby="agenda-encontros-heading">
          <h2
            id="agenda-encontros-heading"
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
                As datas e os locais dos próximos encontros serão publicados aqui assim
                que confirmados. Deixe seu contato abaixo para receber informações.
              </p>
            </div>
          )}
        </section>

        <div id="formulario-encontros" className="mx-auto mt-14 max-w-2xl">
          <InquiryForm
            defaultCategory="evento_mulheres"
            allowCategoryChange
            books={books}
            sourcePath="/encontros"
            ctaOrigin="pagina_encontros"
            heading="Receba informações sobre os encontros"
            description="Informe seu canal de retorno para acompanhar os próximos encontros do movimento."
            submitLabel="Registrar interesse"
            isPersistenceConfigured={isPersistenceConfigured()}
          />
        </div>
      </div>
    </div>
  );
}
