import type { Metadata } from "next";
import Link from "next/link";
import { BookCoverFrame } from "@/components/BookCoverFrame";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { StatusBadge } from "@/components/platform/StatusBadge";
import { getPublicBooks } from "@/lib/repositories/content-repository";
import { buildExternalBookUrl } from "@/lib/security/urls";
import { canonicalFor } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Livros",
  description:
    "Catálogo editorial dos livros referenciados em Conexão que Muda Vidas, suas mentorias relacionadas e o livro coletivo em planejamento.",
  alternates: canonicalFor("/livros"),
};

export default async function LivrosPage() {
  const books = await getPublicBooks();

  return (
    <section className="bg-canvas py-14 sm:py-20">
      <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
        <EditorialSectionHeader
          headingLevel="h1"
          eyebrow="Catálogo editorial"
          title="Livros, créditos e mentorias"
          subtitle="Explore cada obra referenciada, seus créditos confirmados, os canais externos oficiais quando disponíveis, a proposta do novo livro coletivo e o caminho para a mentoria relacionada."
        />

        <div className="mt-12 space-y-8">
          {books.map((book, index) => {
            const isProposed = book.editorial_status === "proposto";
            const externalUrl = isProposed
              ? null
              : buildExternalBookUrl(book.purchase_url, book.required_query_params);

            return (
              <article
                key={book.id}
                className="grid grid-cols-1 items-center gap-8 rounded-[14px] border border-ink bg-surface p-6 sm:p-8 md:grid-cols-12"
              >
                <div className="md:col-span-4 lg:col-span-3">
                  <Link href={`/livros/${book.slug}`} className="block">
                    <BookCoverFrame
                      book={book}
                      variant="stage"
                      preload={index === 0}
                    />
                  </Link>
                </div>

                <div className="md:col-span-8 lg:col-span-9">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <StatusBadge status={book.editorial_status} />
                    {book.publisher ? (
                      <span className="text-xs font-medium text-muted">
                        {book.publisher}
                      </span>
                    ) : null}
                  </div>

                  <h2 className="mt-3 font-editorial text-3xl leading-tight font-semibold text-ink sm:text-4xl">
                    <Link
                      href={`/livros/${book.slug}`}
                      className="hover:text-gold-deep"
                    >
                      {book.title}
                    </Link>
                  </h2>

                  {book.subtitle ? (
                    <p className="mt-1 font-editorial text-xl italic text-muted">
                      {book.subtitle}
                    </p>
                  ) : null}

                  <p className="mt-2 text-sm font-medium text-ink">
                    Créditos: {book.author_credits}
                    {book.editorial_coordinator
                      ? ` · Coordenação editorial: ${book.editorial_coordinator}`
                      : ""}
                  </p>

                  <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-ink-soft">
                    {book.short_description}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    {isProposed ? (
                      <>
                        <Link href="/coautoria" className="btn-primary text-sm">
                          Conhecer a proposta de coautoria
                        </Link>
                        <Link
                          href={`/livros/${book.slug}`}
                          className="btn-secondary text-sm"
                        >
                          Ver detalhes da proposta
                        </Link>
                      </>
                    ) : (
                      <>
                        <Link
                          href={`/livros/${book.slug}`}
                          className="btn-primary text-sm"
                        >
                          Conhecer o livro
                        </Link>
                        {externalUrl && book.purchase_label ? (
                          <a
                            href={externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-gold text-sm"
                          >
                            {book.purchase_label}
                          </a>
                        ) : null}
                        <Link
                          href={`/livros/${book.slug}#mentoria`}
                          className="btn-secondary text-sm"
                        >
                          Interesse na mentoria
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
