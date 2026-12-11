import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookCoverFrame } from "@/components/BookCoverFrame";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { StatusBadge } from "@/components/platform/StatusBadge";
import {
  getPublicBooks,
  getPublicProgramAreas,
  getPublicSections,
} from "@/lib/repositories/content-repository";
import { canonicalFor } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Literatura",
  description:
    "Visão editorial de Conexão que Muda Vidas: livros autorais, projetos coletivos de coautoria, mentorias ligadas a cada obra e incentivo à escrita.",
  alternates: canonicalFor("/literatura"),
};

export default async function LiteraturaPage() {
  const [sections, books, areas] = await Promise.all([
    getPublicSections("literatura"),
    getPublicBooks(),
    getPublicProgramAreas(),
  ]);
  const main = sections.main;
  const literaturaArea = areas.find((a) => a.slug === "literatura");
  const referencedBooks = books.filter((b) => b.editorial_status !== "proposto");
  const collectiveBook = books.find((b) => b.editorial_status === "proposto");

  return (
    <div className="bg-canvas py-14 sm:py-20">
      <div className="safe-x mx-auto max-w-[1260px]">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            {literaturaArea ? (
              <div className="mb-3">
                <StatusBadge status={literaturaArea.status} />
              </div>
            ) : null}
            <EditorialSectionHeader
              align="left"
              headingLevel="h1"
              eyebrow={main?.eyebrow ?? "Dimensão editorial"}
              title={
                main?.title ?? "Histórias compartilhadas que despertam novos começos"
              }
              subtitle={main?.subtitle}
            />
            {main?.body ? (
              <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-ink-soft">
                {main.body}
              </p>
            ) : null}
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/livros" className="btn-primary text-sm">
                Ver catálogo completo
              </Link>
              <Link href="/coautoria" className="btn-secondary text-sm">
                Proposta de coautoria
              </Link>
              <Link href="/mentorias" className="btn-secondary text-sm">
                Mentorias por livro
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] border border-ink bg-sand">
              <Image
                src={main?.image_url ?? "/images/ambiente-hero-caderno.jpg"}
                alt={main?.image_alt ?? "Caderno aberto sobre linho bege com caneta dourada"}
                fill
                preload
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        {/* Pilares da atuação literária */}
        <section className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
          <article className="rounded-[12px] border border-ink bg-surface p-6">
            <p className="text-xs font-semibold tracking-[0.16em] text-gold-deep uppercase">
              Obras e créditos reais
            </p>
            <h2 className="mt-2 font-editorial text-2xl font-semibold text-ink">
              Livros individuais e em coautoria
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Cada obra possui página própria, ficha editorial transparente e link
              externo oficial apenas quando confirmado.
            </p>
          </article>

          <article className="rounded-[12px] border border-ink bg-surface p-6">
            <p className="text-xs font-semibold tracking-[0.16em] text-gold-deep uppercase">
              Aprofundamento
            </p>
            <h2 className="mt-2 font-editorial text-2xl font-semibold text-ink">
              Mentorias vinculadas a cada obra
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Os livros abrem trilhas específicas de mentoria com registro de interesse
              vinculado diretamente a cada obra.
            </p>
          </article>

          <article className="rounded-[12px] border border-ink bg-surface p-6">
            <p className="text-xs font-semibold tracking-[0.16em] text-gold-deep uppercase">
              Incentivo à escrita
            </p>
            <h2 className="mt-2 font-editorial text-2xl font-semibold text-ink">
              Escrita coletiva e encontros com escritores
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Espaço em estruturação para coautoria, rodas literárias e incentivo a novos
              autores que desejam transformar vivências em livro.
            </p>
          </article>
        </section>

        {/* Obras referenciadas */}
        <section className="mt-14" aria-labelledby="obras-literatura-heading">
          <h2
            id="obras-literatura-heading"
            className="font-editorial text-3xl font-semibold text-ink"
          >
            Obras referenciadas
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
            {referencedBooks.map((book) => (
              <article
                key={book.id}
                className="flex flex-col justify-between rounded-[14px] border border-ink bg-surface p-6"
              >
                <div>
                  <div className="mx-auto mb-5 max-w-[168px]">
                    <BookCoverFrame book={book} variant="stage" />
                  </div>
                  <StatusBadge status={book.editorial_status} />
                  <h3 className="mt-2.5 font-editorial text-2xl font-semibold text-ink">
                    {book.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {book.short_description}
                  </p>
                </div>
                <div className="mt-5 flex flex-col gap-2">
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
        </section>

        {/* Proposta do novo livro coletivo */}
        {collectiveBook ? (
          <section className="mt-12 rounded-[14px] border border-gold bg-surface p-6 sm:p-8">
            <StatusBadge status={collectiveBook.editorial_status} />
            <h2 className="mt-3 font-editorial text-3xl font-semibold text-ink">
              Novo livro coletivo: {collectiveBook.title}
            </h2>
            {collectiveBook.subtitle ? (
              <p className="mt-1 font-editorial text-xl italic text-muted">
                {collectiveBook.subtitle}
              </p>
            ) : null}
            <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-ink-soft sm:text-base">
              {collectiveBook.short_description}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/coautoria" className="btn-primary text-sm">
                Conhecer a proposta em seis partes
              </Link>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
