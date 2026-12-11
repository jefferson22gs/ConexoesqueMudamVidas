import Link from "next/link";
import { BookCoverFrame } from "@/components/BookCoverFrame";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { StatusBadge } from "@/components/platform/StatusBadge";
import type { BookRecord } from "@/lib/types/domain";

interface HomeBooksAndMentorshipsProps {
  books: BookRecord[];
}

export function HomeBooksAndMentorships({
  books,
}: HomeBooksAndMentorshipsProps) {
  const referencedBooks = books.filter((b) => b.editorial_status !== "proposto");
  const collectiveBook = books.find((b) => b.editorial_status === "proposto") ?? null;

  return (
    <section
      id="livros-e-mentorias"
      className="relative overflow-hidden border-y border-border-subtle/80 bg-canvas py-16 sm:py-20 lg:py-24"
    >
      <svg
        viewBox="0 0 1280 620"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
        preserveAspectRatio="none"
      >
        <path
          d="M-40 310 C60 120, 210 35, 360 -20"
          stroke="#D6A441"
          strokeWidth="1.2"
        />
        <path
          d="M960 640 C1120 550, 1220 430, 1310 290"
          stroke="#D6A441"
          strokeWidth="1.2"
        />
      </svg>

      <div className="safe-x relative mx-auto max-w-[1260px]">
        <EditorialSectionHeader
          eyebrow="Literatura e acompanhamento"
          title="Livros e mentorias"
          subtitle="Conheça as obras referenciadas com seus créditos confirmados e manifeste interesse na mentoria associada a cada livro."
        />

        <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
          {referencedBooks.map((book) => (
            <article
              key={book.id}
              className="flex flex-col items-center text-center"
            >
              <Link
                href={`/livros/${book.slug}`}
                className="block w-full transition-transform duration-200 hover:-translate-y-1"
                aria-label={`Conhecer o livro ${book.title}`}
              >
                <BookCoverFrame book={book} variant="stage" />
              </Link>

              <div className="mt-5">
                <StatusBadge status={book.editorial_status} />
              </div>

              <div className="mt-3 flex flex-1 flex-col items-center">
                <h3 className="font-editorial text-[1.85rem] leading-tight font-semibold text-ink">
                  {book.title}
                </h3>
                <p className="mt-1.5 font-editorial text-lg italic text-muted">
                  {book.subtitle ?? book.author_credits}
                </p>
                {book.editorial_coordinator ? (
                  <p className="mt-1 text-xs text-muted">
                    Coordenação/crédito: {book.editorial_coordinator}
                  </p>
                ) : null}
              </div>

              <div className="mt-5 flex w-full max-w-[270px] flex-col gap-2.5">
                <Link
                  href={`/livros/${book.slug}`}
                  className="btn-primary w-full text-sm"
                >
                  Conheça o livro
                </Link>
                <Link
                  href={`/livros/${book.slug}#mentoria`}
                  className="btn-secondary w-full text-sm"
                >
                  Tenho interesse na mentoria
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Destaque editorial separado para o novo livro coletivo em planejamento */}
        {collectiveBook ? (
          <article className="mt-14 grid grid-cols-1 items-center gap-8 rounded-[16px] border border-ink bg-surface p-6 sm:p-8 lg:grid-cols-12">
            <div className="flex justify-center lg:col-span-4">
              <div className="flex aspect-[2/3] w-full max-w-[210px] flex-col justify-between rounded-[10px] border border-gold bg-canvas p-5 text-left shadow-sm">
                <div>
                  <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-gold-deep uppercase">
                    Capa em definição
                  </p>
                  <div className="mt-2 h-[1.5px] w-8 bg-gold" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-editorial text-2xl leading-tight font-semibold text-ink">
                    {collectiveBook.title}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    Obra coletiva em planejamento
                  </p>
                </div>
                <p className="border-t border-border-subtle pt-2.5 text-[0.7rem] text-muted">
                  Idealização Simone Rodrigues
                </p>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <StatusBadge status={collectiveBook.editorial_status} />
                <span className="text-xs font-medium text-muted">
                  Novo livro coletivo em planejamento
                </span>
              </div>
              <h3 className="mt-3 font-editorial text-3xl leading-tight font-semibold text-ink sm:text-4xl">
                {collectiveBook.title}
              </h3>
              {collectiveBook.subtitle ? (
                <p className="mt-1.5 font-editorial text-xl italic text-muted">
                  {collectiveBook.subtitle}
                </p>
              ) : null}
              <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-ink-soft sm:text-base">
                {collectiveBook.short_description}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/coautoria" className="btn-primary text-sm">
                  Conhecer a proposta
                </Link>
                <Link
                  href={`/livros/${collectiveBook.slug}`}
                  className="btn-secondary text-sm"
                >
                  Ver ficha editorial
                </Link>
              </div>
            </div>
          </article>
        ) : null}

        <div className="mt-10 text-center">
          <Link
            href="/livros"
            className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-gold-deep underline decoration-gold underline-offset-4 hover:text-ink"
          >
            Ver catálogo editorial completo
          </Link>
        </div>
      </div>
    </section>
  );
}
