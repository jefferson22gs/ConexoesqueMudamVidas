import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookCoverFrame } from "@/components/BookCoverFrame";
import { InquiryForm } from "@/components/InquiryForm";
import { StatusBadge } from "@/components/platform/StatusBadge";
import { isPersistenceConfigured } from "@/lib/env";
import {
  getPublicBooks,
  getPublicMentorshipBySlug,
} from "@/lib/repositories/content-repository";
import { sanitizeHttpsOnlyUrl } from "@/lib/security/urls";
import { canonicalFor } from "@/lib/seo";
import { MENTORSHIP_FOCUS_LABELS } from "@/lib/types/domain";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const mentorship = await getPublicMentorshipBySlug(slug);
  if (!mentorship) return { title: "Mentoria não encontrada" };
  return {
    title: mentorship.title,
    description: mentorship.summary,
    alternates: canonicalFor(`/mentorias/${mentorship.slug}`),
  };
}

export default async function MentoriaDetalhePage({ params }: PageProps) {
  const { slug } = await params;
  const [mentorship, books] = await Promise.all([
    getPublicMentorshipBySlug(slug),
    getPublicBooks(),
  ]);

  if (!mentorship) {
    notFound();
  }

  const isBookMentorship = mentorship.mentorship_kind === "livro";
  const linkedBook = isBookMentorship
    ? books.find((b) => b.id === mentorship.book_id) ?? null
    : null;

  if (isBookMentorship && !linkedBook) {
    notFound();
  }

  const externalCta = sanitizeHttpsOnlyUrl(mentorship.external_cta_url);
  const optionalDetails = [
    {
      label: "Área temática",
      value: mentorship.focus_area
        ? MENTORSHIP_FOCUS_LABELS[mentorship.focus_area]
        : null,
    },
    { label: "Público", value: mentorship.audience },
    { label: "Formato", value: mentorship.format },
    { label: "Duração", value: mentorship.duration },
    { label: "Investimento / valores", value: mentorship.pricing_notes },
    { label: "Condições", value: mentorship.conditions },
  ].filter((item): item is { label: string; value: string } => Boolean(item.value));

  const mentorshipBooks = books.filter((b) => b.editorial_status !== "proposto");

  return (
    <div className="bg-canvas py-12 sm:py-16">
      <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
        <nav aria-label="Caminho de navegação" className="mb-8 text-sm text-muted">
          <Link href="/" className="hover:text-ink hover:underline">
            Início
          </Link>{" "}
          /{" "}
          <Link href="/mentorias" className="hover:text-ink hover:underline">
            Mentorias
          </Link>{" "}
          / <span className="font-medium text-ink">{mentorship.title}</span>
        </nav>

        <div className="grid grid-cols-1 items-start gap-10 rounded-[14px] border border-ink bg-surface p-6 sm:p-10 lg:grid-cols-12">
          {linkedBook ? (
            <div className="lg:col-span-4">
              <BookCoverFrame book={linkedBook} variant="frontal" preload />
              <p className="mt-3 text-center text-xs text-muted">
                Obra vinculada:{" "}
                <Link
                  href={`/livros/${linkedBook.slug}`}
                  className="font-semibold text-gold-deep underline underline-offset-4"
                >
                  {linkedBook.title}
                </Link>
              </p>
            </div>
          ) : null}

          <div className={linkedBook ? "lg:col-span-8" : "lg:col-span-12"}>
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
                {linkedBook
                  ? `Mentoria vinculada ao livro ${linkedBook.title}`
                  : "Mentoria de desenvolvimento humano"}
              </p>
              <StatusBadge
                status={
                  mentorship.offer_status === "aberta"
                    ? "aberto"
                    : mentorship.offer_status === "encerrada"
                      ? "concluido"
                      : "planejamento"
                }
                label={
                  mentorship.offer_status === "aberta"
                    ? "Proposta publicada"
                    : mentorship.offer_status === "encerrada"
                      ? "Encerrada"
                      : "Interesse preliminar"
                }
              />
            </div>
            <div className="mt-2 h-[2px] w-12 bg-gold" aria-hidden="true" />
            <h1 className="mt-4 font-editorial text-4xl leading-tight font-semibold text-ink sm:text-5xl">
              {mentorship.title}
            </h1>
            <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-ink-soft">
              {mentorship.summary}
            </p>
            {mentorship.body ? (
              <div className="mt-4 max-w-[65ch] space-y-3 text-base leading-relaxed text-ink-soft">
                {mentorship.body
                  .split("\n\n")
                  .filter(Boolean)
                  .map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
              </div>
            ) : null}

            {/* Campos não informados ficam ocultos na página pública */}
            {optionalDetails.length > 0 ? (
              <dl className="mt-6 grid grid-cols-1 gap-4 rounded-[10px] border border-border-subtle bg-canvas/65 p-5 sm:grid-cols-2">
                {optionalDetails.map((detail) => (
                  <div key={detail.label}>
                    <dt className="text-xs font-semibold tracking-wider text-muted uppercase">
                      {detail.label}
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-ink">
                      {detail.value}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}

            {linkedBook ? (
              <p className="mt-5 text-xs leading-relaxed text-muted">
                A compra do livro acontece na loja externa e não inclui matrícula ou
                acesso à mentoria.
              </p>
            ) : null}

            {externalCta && mentorship.external_cta_label ? (
              <div className="mt-6">
                <a
                  href={externalCta}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  {mentorship.external_cta_label}
                </a>
              </div>
            ) : null}
          </div>
        </div>

        <div className="mx-auto mt-12 max-w-2xl">
          <InquiryForm
            defaultCategory={isBookMentorship ? "mentoria" : "mentoria_geral"}
            books={mentorshipBooks}
            defaultBookSlug={linkedBook?.slug ?? null}
            mentorshipId={mentorship.id}
            sourcePath={`/mentorias/${mentorship.slug}`}
            ctaOrigin={`mentoria_${mentorship.slug}`}
            heading="Manifestar interesse nesta mentoria"
            submitLabel={
              linkedBook
                ? "Tenho interesse na mentoria deste livro"
                : "Manifestar interesse nesta mentoria"
            }
            disclaimer="O envio registra seu interesse e não constitui matrícula, reserva de vaga ou pagamento."
            isPersistenceConfigured={isPersistenceConfigured()}
          />
        </div>
      </div>
    </div>
  );
}
