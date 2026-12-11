import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookCoverFrame } from "@/components/BookCoverFrame";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { InquiryForm } from "@/components/InquiryForm";
import { StatusBadge } from "@/components/platform/StatusBadge";
import { isPersistenceConfigured } from "@/lib/env";
import {
  getPublicBooks,
  getPublicMentorships,
  getPublicSections,
} from "@/lib/repositories/content-repository";
import { canonicalFor } from "@/lib/seo";
import {
  MENTORSHIP_FOCUS_LABELS,
  type MentorshipFocusArea,
} from "@/lib/types/domain";

export const metadata: Metadata = {
  title: "Mentorias",
  description:
    "Conheça as mentorias vinculadas a cada livro e as trilhas de desenvolvimento humano em estruturação no movimento Conexão que Muda Vidas.",
  alternates: canonicalFor("/mentorias"),
};

const FOCUS_AREA_DESCRIPTIONS: Record<MentorshipFocusArea, string> = {
  pessoal:
    "Clareza de propósitos, organização de rotina, disciplina e amadurecimento emocional.",
  profissional:
    "Transições de carreira, postura profissional e caminhos práticos para novas oportunidades.",
  empreendedorismo:
    "Estruturação de ideias, autonomia financeira e conexões sustentáveis de negócios.",
  posicionamento:
    "Comunicação autêntica, expressão de valor e fortalecimento de presença pessoal e institucional.",
  autoconhecimento:
    "Escuta qualificada, reconhecimento de talentos e fortalecimento da autoestima.",
};

export default async function MentoriasPage() {
  const [sections, books, mentorships] = await Promise.all([
    getPublicSections("mentorias"),
    getPublicBooks(),
    getPublicMentorships(),
  ]);
  const main = sections.main;
  const paragraphs = (main?.body ?? "").split("\n\n").filter(Boolean);

  const booksForMentorship = books.filter(
    (book) => book.editorial_status !== "proposto"
  );

  const mentorshipByBookId = new Map(
    mentorships
      .filter((m) => m.mentorship_kind === "livro" && Boolean(m.book_id))
      .map((m) => [m.book_id as string, m])
  );

  const generalMentorships = mentorships.filter(
    (m) => m.mentorship_kind === "geral"
  );
  const focusAreas = Object.keys(
    MENTORSHIP_FOCUS_LABELS
  ) as MentorshipFocusArea[];

  return (
    <div className="bg-canvas py-14 sm:py-20">
      <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <EditorialSectionHeader
              align="left"
              headingLevel="h1"
              eyebrow={main?.eyebrow ?? "Mentorias"}
              title={
                main?.title ??
                "Desenvolvimento humano e mentorias ligadas a cada livro"
              }
              subtitle={main?.subtitle}
            />
            {paragraphs.length > 0 ? (
              <div className="mt-4 max-w-[65ch] space-y-3 text-base leading-relaxed text-ink-soft">
                {paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            ) : null}
          </div>

          {main?.image_url ? (
            <div className="lg:col-span-5">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] border border-ink bg-sand">
                <Image
                  src={main.image_url}
                  alt={
                    main.image_alt ??
                    "Ambiente claro com poltrona bege, manta e xícara de cerâmica sobre livros"
                  }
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

        {/* Seção 1: Mentorias vinculadas a cada livro */}
        <section className="mt-14" aria-labelledby="mentorias-obras-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
                Trilhas por obra
              </p>
              <h2
                id="mentorias-obras-heading"
                className="mt-1 font-editorial text-3xl font-semibold text-ink sm:text-4xl"
              >
                Mentorias vinculadas a cada livro
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-muted">
              A aquisição do livro ocorre em loja externa quando confirmada e não
              inclui matrícula ou acesso à mentoria.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {booksForMentorship.map((book) => {
              const mentorship = mentorshipByBookId.get(book.id);
              return (
                <article
                  key={book.id}
                  className="flex flex-col justify-between rounded-[12px] border border-ink bg-surface p-6"
                >
                  <div>
                    <div className="mx-auto mb-5 max-w-[168px]">
                      <BookCoverFrame book={book} variant="stage" />
                    </div>
                    <StatusBadge
                      status={mentorship ? "aberto" : "planejamento"}
                      label={
                        mentorship ? "Proposta publicada" : "Interesse preliminar"
                      }
                    />
                    <h3 className="mt-2.5 font-editorial text-2xl font-semibold text-ink">
                      {mentorship ? mentorship.title : book.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {mentorship ? mentorship.summary : book.mentorship_teaser}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-col gap-2">
                    {mentorship ? (
                      <Link
                        href={`/mentorias/${mentorship.slug}`}
                        className="btn-primary w-full text-sm"
                      >
                        Conhecer a proposta
                      </Link>
                    ) : (
                      <Link
                        href={`/livros/${book.slug}#mentoria`}
                        className="btn-primary w-full text-sm"
                      >
                        Tenho interesse na mentoria deste livro
                      </Link>
                    )}
                    <Link
                      href={`/livros/${book.slug}`}
                      className="btn-secondary w-full text-sm"
                    >
                      Ver detalhes do livro
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          <div id="formulario-mentoria-livro" className="mx-auto mt-10 max-w-2xl">
            <InquiryForm
              defaultCategory="mentoria"
              books={booksForMentorship}
              sourcePath="/mentorias"
              ctaOrigin="pagina_mentorias_livro"
              heading="Interesse na mentoria de um livro"
              description="Escolha o livro de seu interesse e deixe seu contato para receber informações assim que o formato desta mentoria for confirmado."
              submitLabel="Tenho interesse na mentoria deste livro"
              disclaimer="Este envio registra apenas manifestação de interesse vinculada ao livro escolhido — não implica matrícula, cobrança ou reserva de vaga."
              isPersistenceConfigured={isPersistenceConfigured()}
            />
          </div>
        </section>

        {/* Seção 2: Mentorias gerais de desenvolvimento humano */}
        <section
          className="mt-16 border-t border-border-subtle pt-14"
          aria-labelledby="mentorias-gerais-heading"
        >
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
              Frente de desenvolvimento
            </p>
            <h2
              id="mentorias-gerais-heading"
              className="mt-1 font-editorial text-3xl font-semibold text-ink sm:text-4xl"
            >
              Áreas de mentorias do movimento
            </h2>
            <p className="mt-2 text-base leading-relaxed text-ink-soft">
              Além das mentorias ligadas às obras, o movimento planeja frentes temáticas
              de desenvolvimento humano. Enquanto formatos, agendas e condições são
              definidos, você pode registrar interesse abaixo.
            </p>
          </div>

          {generalMentorships.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
              {generalMentorships.map((mentorship) => (
                <article
                  key={mentorship.id}
                  className="flex flex-col justify-between rounded-[12px] border border-ink bg-surface p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge
                        status={
                          mentorship.offer_status === "aberta"
                            ? "aberto"
                            : "planejamento"
                        }
                        label={
                          mentorship.offer_status === "aberta"
                            ? "Proposta publicada"
                            : "Em estruturação"
                        }
                      />
                      {mentorship.focus_area ? (
                        <span className="text-xs font-medium text-muted">
                          {MENTORSHIP_FOCUS_LABELS[mentorship.focus_area]}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-3 font-editorial text-2xl font-semibold text-ink">
                      {mentorship.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                      {mentorship.summary}
                    </p>
                  </div>
                  <div className="mt-5">
                    <Link
                      href={`/mentorias/${mentorship.slug}`}
                      className="btn-primary text-sm"
                    >
                      Conhecer detalhes
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : null}

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {focusAreas.map((area) => (
              <article
                key={area}
                className="rounded-[12px] border border-border-subtle bg-surface p-6"
              >
                <StatusBadge status="planejamento" label="Em estruturação" />
                <h3 className="mt-3 font-editorial text-2xl font-semibold text-ink">
                  {MENTORSHIP_FOCUS_LABELS[area]}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {FOCUS_AREA_DESCRIPTIONS[area]}
                </p>
              </article>
            ))}
          </div>

          <div id="formulario-mentoria" className="mx-auto mt-12 max-w-2xl">
            <InquiryForm
              defaultCategory="mentoria_geral"
              books={booksForMentorship}
              sourcePath="/mentorias"
              ctaOrigin="pagina_mentorias_geral"
              heading="Manifestar interesse em mentorias de desenvolvimento"
              description="Conte qual frente de desenvolvimento mais faz sentido para o seu momento. Entraremos em contato quando novas propostas forem publicadas."
              submitLabel="Manifestar interesse em mentorias"
              disclaimer="O envio registra apenas interesse preliminar — não há cobrança, matrícula automática ou oferta comercial fechada."
              isPersistenceConfigured={isPersistenceConfigured()}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
