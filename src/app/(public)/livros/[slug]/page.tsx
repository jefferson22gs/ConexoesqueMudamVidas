import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookCoverFrame } from "@/components/BookCoverFrame";
import { InquiryForm } from "@/components/InquiryForm";
import { JsonLd } from "@/components/JsonLd";
import { getSiteUrl, isPersistenceConfigured } from "@/lib/env";
import {
  getPublicBookBySlug,
  getPublicBooks,
  getPublicMentorshipByBookId,
} from "@/lib/repositories/content-repository";
import { buildExternalBookUrl } from "@/lib/security/urls";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(val: string | string[] | undefined): string | null {
  if (typeof val === "string") return val;
  if (Array.isArray(val) && val.length > 0) return val[0] ?? null;
  return null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const book = await getPublicBookBySlug(slug);
  if (!book) {
    return { title: "Livro não encontrado" };
  }
  return {
    title: book.title,
    description: book.short_description,
    alternates: { canonical: `/livros/${book.slug}` },
    openGraph: {
      title: book.title,
      description: book.short_description,
      type: "book",
      images: book.cover_image_url ? [{ url: book.cover_image_url }] : undefined,
    },
  };
}

export default async function LivroDetalhePage({ params, searchParams }: PageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const [book, allBooks] = await Promise.all([
    getPublicBookBySlug(slug),
    getPublicBooks(),
  ]);

  if (!book) {
    notFound();
  }

  const publishedMentorship = await getPublicMentorshipByBookId(book.id);
  const siteUrl = getSiteUrl();

  const utm = {
    utmSource: firstParam(query.utm_source),
    utmMedium: firstParam(query.utm_medium),
    utmCampaign: firstParam(query.utm_campaign),
    utmContent: firstParam(query.utm_content),
  };

  // Preserva obrigatoriamente parâmetros comerciais (como parceiro=11972 na Literare)
  const externalBuyUrl = buildExternalBookUrl(
    book.purchase_url,
    book.required_query_params,
    {
      utm_source: utm.utmSource,
      utm_medium: utm.utmMedium,
      utm_campaign: utm.utmCampaign,
      utm_content: utm.utmContent,
    }
  );

  // Dados estruturados estritamente factuais (sem inventar preço, avaliação ou disponibilidade)
  const bookJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Book",
    name: book.title,
    description: book.short_description,
    inLanguage: "pt-BR",
    url: `${siteUrl}/livros/${book.slug}`,
    author:
      book.simone_role === "autora"
        ? { "@type": "Person", name: "Simone Rodrigues" }
        : { "@type": "Organization", name: book.author_credits },
  };
  if (book.publisher) {
    bookJsonLd.publisher = { "@type": "Organization", name: book.publisher };
  }
  if (book.cover_image_url) {
    bookJsonLd.image = book.cover_image_url.startsWith("http")
      ? book.cover_image_url
      : `${siteUrl}${book.cover_image_url}`;
  }

  return (
    <>
      <JsonLd data={bookJsonLd} />

      <div className="bg-canvas py-10 sm:py-16">
        <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
          <nav aria-label="Caminho de navegação" className="mb-8 text-sm text-muted">
            <Link href="/" className="hover:text-ink hover:underline">
              Início
            </Link>{" "}
            <span aria-hidden="true">/</span>{" "}
            <Link href="/livros" className="hover:text-ink hover:underline">
              Livros
            </Link>{" "}
            <span aria-hidden="true">/</span>{" "}
            <span className="font-medium text-ink">{book.title}</span>
          </nav>

          {/* Landing principal da obra com apresentação frontal sem deformação */}
          <div className="grid grid-cols-1 items-start gap-10 rounded-[14px] border border-ink bg-surface p-6 sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <BookCoverFrame
                book={book}
                variant="frontal"
                preload
                sizes="(max-width: 1024px) 90vw, 320px"
              />
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
                {book.editorial_status === "disponivel"
                  ? "Obra publicada"
                  : "Apresentação editorial"}
              </p>
              <div className="mt-2 h-[2px] w-12 bg-gold" aria-hidden="true" />

              <h1 className="mt-4 font-editorial text-4xl leading-[1.08] font-semibold text-ink sm:text-5xl">
                {book.title}
              </h1>

              {book.subtitle ? (
                <p className="mt-2 font-editorial text-2xl italic text-muted">
                  {book.subtitle}
                </p>
              ) : null}

              <p className="mt-5 max-w-[65ch] text-base leading-relaxed text-ink-soft sm:text-[1.05rem]">
                {book.full_description}
              </p>

              {/* Ficha editorial confirmada */}
              <dl className="mt-6 grid grid-cols-1 gap-3 rounded-[10px] border border-border-subtle bg-canvas/65 p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold tracking-wider text-muted uppercase">
                    Créditos
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink">{book.author_credits}</dd>
                </div>
                {book.editorial_coordinator ? (
                  <div>
                    <dt className="text-xs font-semibold tracking-wider text-muted uppercase">
                      Coordenação / Crédito editorial
                    </dt>
                    <dd className="mt-0.5 font-medium text-ink">
                      {book.editorial_coordinator}
                    </dd>
                  </div>
                ) : null}
                {book.publisher ? (
                  <div>
                    <dt className="text-xs font-semibold tracking-wider text-muted uppercase">
                      Editora
                    </dt>
                    <dd className="mt-0.5 font-medium text-ink">{book.publisher}</dd>
                  </div>
                ) : null}
                {book.asin ? (
                  <div>
                    <dt className="text-xs font-semibold tracking-wider text-muted uppercase">
                      Referência Amazon (ASIN)
                    </dt>
                    <dd className="mt-0.5 font-medium text-ink">
                      {book.asin} (edição disponível para consulta na Amazon)
                    </dd>
                  </div>
                ) : null}
              </dl>

              <div className="mt-7 flex flex-wrap gap-3">
                {externalBuyUrl && book.purchase_label ? (
                  <a
                    href={externalBuyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary"
                  >
                    {book.purchase_label}
                  </a>
                ) : (
                  <span className="inline-flex min-h-[46px] items-center rounded-[10px] border border-border-subtle bg-canvas px-4 text-sm font-medium text-muted">
                    Apresentação editorial · Link de compra ainda não confirmado
                  </span>
                )}
                <a href="#mentoria" className="btn-secondary">
                  Tenho interesse na mentoria deste livro
                </a>
              </div>
            </div>
          </div>

          {/* Seção dedicada da mentoria vinculada a esta obra */}
          <section
            id="mentoria"
            aria-labelledby="mentoria-obra-titulo"
            className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12"
          >
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
                Mentoria vinculada a esta obra
              </p>
              <div className="mt-2 h-[2px] w-12 bg-gold" aria-hidden="true" />
              <h2
                id="mentoria-obra-titulo"
                className="mt-4 font-editorial text-3xl leading-tight font-semibold text-ink sm:text-4xl"
              >
                {publishedMentorship
                  ? publishedMentorship.title
                  : `Mentoria ligada a ${book.title}`}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-ink-soft">
                {publishedMentorship
                  ? publishedMentorship.summary
                  : book.mentorship_teaser ||
                    "Cada livro apresentado no site terá uma proposta própria de mentoria. Deixe seu contato para receber informações assim que os detalhes desta frente forem publicados."}
              </p>

              {publishedMentorship ? (
                <div className="mt-6">
                  <Link
                    href={`/mentorias/${publishedMentorship.slug}`}
                    className="btn-gold text-sm"
                  >
                    Ver página completa da mentoria
                  </Link>
                </div>
              ) : (
                <p className="mt-4 rounded-[10px] border border-border-subtle bg-surface p-4 text-sm text-muted">
                  O formato, a duração e as condições desta mentoria ainda estão em
                  definição. O registro ao lado manifesta interesse preliminar e não
                  representa matrícula ou reserva de vaga.
                </p>
              )}
            </div>

            <div className="lg:col-span-7">
              <InquiryForm
                defaultCategory="mentoria"
                books={allBooks}
                defaultBookSlug={book.slug}
                mentorshipId={publishedMentorship?.id ?? null}
                sourcePath={`/livros/${book.slug}`}
                ctaOrigin={`livro_mentoria_${book.slug}`}
                heading={`Interesse na mentoria de ${book.title}`}
                description="Deixe seu nome e seu melhor canal de retorno para saber quando a proposta desta mentoria for publicada."
                submitLabel="Tenho interesse na mentoria deste livro"
                disclaimer="O envio registra apenas manifestação de interesse vinculada a esta obra — não constitui matrícula, reserva de vaga ou cobrança."
                isPersistenceConfigured={isPersistenceConfigured()}
                utm={utm}
              />
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
