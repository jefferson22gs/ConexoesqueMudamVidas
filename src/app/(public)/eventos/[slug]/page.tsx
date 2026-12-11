import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InquiryForm } from "@/components/InquiryForm";
import { JsonLd } from "@/components/JsonLd";
import { getSiteUrl, isPersistenceConfigured } from "@/lib/env";
import { presentEventAction } from "@/lib/events/event-presenter";
import {
  getPublicBooks,
  getPublicEventBySlug,
} from "@/lib/repositories/content-repository";
import { canonicalFor } from "@/lib/seo";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = await getPublicEventBySlug(slug);
  if (!event) return { title: "Encontro não encontrado" };
  return {
    title: event.title,
    description: event.description,
    alternates: canonicalFor(`/eventos/${event.slug}`),
  };
}

export default async function EventoDetalhePage({ params }: PageProps) {
  const { slug } = await params;
  const [event, books] = await Promise.all([
    getPublicEventBySlug(slug),
    getPublicBooks(),
  ]);

  if (!event) {
    notFound();
  }

  const presented = presentEventAction(event);
  const siteUrl = getSiteUrl();

  // JSON-LD de Event apenas quando há data de início confirmada
  const eventJsonLd =
    presented.hasConfirmedSchedule && event.starts_at
      ? {
          "@context": "https://schema.org",
          "@type": "Event",
          name: event.title,
          description: event.description,
          startDate: event.starts_at,
          ...(event.ends_at ? { endDate: event.ends_at } : {}),
          organizer: {
            "@type": "Organization",
            name: event.organizer,
            url: siteUrl,
          },
          ...(event.venue || event.city
            ? {
                location: {
                  "@type": "Place",
                  name: event.venue ?? event.city,
                  ...(event.city ? { address: event.city } : {}),
                },
              }
            : {}),
        }
      : null;

  return (
    <>
      {eventJsonLd ? <JsonLd data={eventJsonLd} /> : null}

      <div className="bg-canvas py-12 sm:py-16">
        <div className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8">
          <nav aria-label="Caminho de navegação" className="mb-8 text-sm text-muted">
            <Link href="/" className="hover:text-ink hover:underline">
              Início
            </Link>{" "}
            /{" "}
            <Link href="/encontros" className="hover:text-ink hover:underline">
              Encontros
            </Link>{" "}
            / <span className="font-medium text-ink">{event.title}</span>
          </nav>

          <article className="rounded-[14px] border border-ink bg-surface p-6 sm:p-10">
            <span className="rounded-full border border-gold bg-canvas px-3 py-1 text-xs font-semibold text-gold-deep">
              {presented.statusBadge}
            </span>

            <h1 className="mt-4 font-editorial text-4xl leading-tight font-semibold text-ink sm:text-5xl">
              {event.title}
            </h1>

            <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-ink-soft">
              {event.description}
            </p>

            <dl className="mt-6 grid grid-cols-1 gap-4 rounded-[10px] border border-border-subtle bg-canvas/65 p-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold text-muted uppercase">
                  Organização
                </dt>
                <dd className="mt-1 font-medium text-ink">{event.organizer}</dd>
              </div>
              {event.guests ? (
                <div>
                  <dt className="text-xs font-semibold text-muted uppercase">
                    Convidados
                  </dt>
                  <dd className="mt-1 font-medium text-ink">{event.guests}</dd>
                </div>
              ) : null}
              {presented.formattedDateRange ? (
                <div>
                  <dt className="text-xs font-semibold text-muted uppercase">
                    Data e horário
                  </dt>
                  <dd className="mt-1 font-medium text-ink">
                    {presented.formattedDateRange}
                  </dd>
                </div>
              ) : null}
              {event.delivery_format ? (
                <div>
                  <dt className="text-xs font-semibold text-muted uppercase">
                    Formato
                  </dt>
                  <dd className="mt-1 font-medium text-ink capitalize">
                    {event.delivery_format}
                  </dd>
                </div>
              ) : null}
              {event.venue || event.city ? (
                <div>
                  <dt className="text-xs font-semibold text-muted uppercase">
                    Local
                  </dt>
                  <dd className="mt-1 font-medium text-ink">
                    {[event.venue, event.city].filter(Boolean).join(" · ")}
                  </dd>
                </div>
              ) : null}
            </dl>

            <div className="mt-7">
              {presented.kind === "closed" ? (
                <div className="rounded-[10px] border border-border-subtle bg-canvas p-4 text-sm text-muted">
                  Este encontro já foi encerrado e não recebe novas inscrições.
                  Consulte a{" "}
                  <Link
                    href="/encontros"
                    className="font-semibold text-gold-deep underline underline-offset-4"
                  >
                    página de encontros
                  </Link>{" "}
                  para acompanhar futuras edições.
                </div>
              ) : presented.kind === "external_registration" && presented.href ? (
                <a
                  href={presented.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  Inscrever-se
                </a>
              ) : null}
            </div>
          </article>

          {presented.kind !== "closed" ? (
            <div className="mt-10">
              <InquiryForm
                defaultCategory="encontro"
                books={books}
                eventId={event.id}
                sourcePath={`/eventos/${event.slug}`}
                ctaOrigin={`evento_${event.slug}`}
                heading="Tenho interesse neste encontro"
                submitLabel="Registrar interesse no encontro"
                disclaimer="O envio manifesta interesse em receber informações sobre este encontro — não representa matrícula ou vaga reservada."
                isPersistenceConfigured={isPersistenceConfigured()}
              />
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
