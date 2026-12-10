import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookCoverFrame } from "@/components/BookCoverFrame";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { InquiryForm } from "@/components/InquiryForm";
import { isPersistenceConfigured } from "@/lib/env";
import {
  getPublicBooks,
  getPublicMentorships,
  getPublicSections,
} from "@/lib/repositories/content-repository";

export const metadata: Metadata = {
  title: "Mentorias",
  description:
    "Conheça a proposta de mentorias vinculadas a cada livro de Simone Rodrigues e manifeste interesse.",
  alternates: { canonical: "/mentorias" },
};

export default async function MentoriasPage() {
  const [sections, books, mentorships] = await Promise.all([
    getPublicSections("mentorias"),
    getPublicBooks(),
    getPublicMentorships(),
  ]);
  const main = sections.main;

  const mentorshipByBookId = new Map(mentorships.map((m) => [m.book_id, m]));

  return (
    <div className="bg-canvas py-14 sm:py-20">
      <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <EditorialSectionHeader
              align="left"
              headingLevel="h1"
              eyebrow={main?.eyebrow ?? "Mentorias por livro"}
              title={
                main?.title ?? "Cada obra abre um caminho próprio de conversa"
              }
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
                  alt={main.image_alt ?? "Ambiente acolhedor de leitura e mentoria"}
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

        {/* Relação obrigatória: cada mentoria ligada a um livro */}
        <section className="mt-14" aria-labelledby="mentorias-obras-heading">
          <h2
            id="mentorias-obras-heading"
            className="font-editorial text-3xl font-semibold text-ink"
          >
            Obras e propostas relacionadas
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {books.map((book) => {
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
                    <p className="text-xs font-semibold tracking-[0.14em] text-gold-deep uppercase">
                      {mentorship ? "Proposta publicada" : "Interesse preliminar"}
                    </p>
                    <h3 className="mt-1.5 font-editorial text-2xl font-semibold text-ink">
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
        </section>

        <div id="formulario-mentoria" className="mx-auto mt-14 max-w-2xl">
          <InquiryForm
            defaultCategory="mentoria"
            books={books}
            sourcePath="/mentorias"
            ctaOrigin="pagina_mentorias"
            heading="Quero saber sobre a mentoria"
            description="Escolha o livro de seu interesse e deixe seu contato para receber informações assim que os detalhes desta mentoria forem confirmados."
            submitLabel="Tenho interesse na mentoria deste livro"
            disclaimer="Este envio registra apenas manifestação de interesse e não implica matrícula, pagamento ou reserva de vaga."
            isPersistenceConfigured={isPersistenceConfigured()}
          />
        </div>
      </div>
    </div>
  );
}
