import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InquiryForm } from "@/components/InquiryForm";
import { isPersistenceConfigured } from "@/lib/env";
import {
  getPublicBooks,
  getPublicProjectBySlug,
} from "@/lib/repositories/content-repository";
import { sanitizeExternalUrl } from "@/lib/security/urls";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublicProjectBySlug(slug);
  if (!project) return { title: "Projeto não encontrado" };
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projetos/${project.slug}` },
  };
}

export default async function ProjetoDetalhePage({ params }: PageProps) {
  const { slug } = await params;
  const [project, books] = await Promise.all([
    getPublicProjectBySlug(slug),
    getPublicBooks(),
  ]);

  if (!project) {
    notFound();
  }

  const safeCtaUrl = sanitizeExternalUrl(project.cta_url);
  const categoryMap = {
    coautoria: "coautoria",
    palestra: "palestra",
    parceria: "parceria",
    consulta: "consulta",
    iniciativa: "geral",
  } as const;

  return (
    <div className="bg-canvas py-12 sm:py-16">
      <div className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8">
        <nav aria-label="Caminho de navegação" className="mb-8 text-sm text-muted">
          <Link href="/" className="hover:text-ink hover:underline">
            Início
          </Link>{" "}
          /{" "}
          <Link href="/projetos" className="hover:text-ink hover:underline">
            Projetos
          </Link>{" "}
          / <span className="font-medium text-ink">{project.title}</span>
        </nav>

        <article className="rounded-[14px] border border-ink bg-surface p-6 sm:p-10">
          <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
            {project.category}
          </p>
          <div className="mt-2 h-[2px] w-12 bg-gold" aria-hidden="true" />
          <h1 className="mt-4 font-editorial text-4xl leading-tight font-semibold text-ink sm:text-5xl">
            {project.title}
          </h1>
          <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-ink-soft">
            {project.summary}
          </p>

          {project.participants ? (
            <p className="mt-4 text-sm text-muted">
              <strong className="text-ink">Participação:</strong> {project.participants}
            </p>
          ) : null}

          {project.content ? (
            <div className="mt-6 max-w-[65ch] space-y-4 text-base leading-relaxed text-ink-soft">
              {project.content
                .split("\n\n")
                .filter(Boolean)
                .map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
            </div>
          ) : null}

          {safeCtaUrl && project.cta_label ? (
            <div className="mt-7">
              {safeCtaUrl.startsWith("https://") ? (
                <a
                  href={safeCtaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  {project.cta_label}
                </a>
              ) : (
                <Link href={safeCtaUrl} className="btn-primary">
                  {project.cta_label}
                </Link>
              )}
            </div>
          ) : null}
        </article>

        <div className="mt-10 max-w-2xl">
          <InquiryForm
            defaultCategory={categoryMap[project.category]}
            books={books}
            projectId={project.id}
            sourcePath={`/projetos/${project.slug}`}
            ctaOrigin={`projeto_${project.slug}`}
            heading={`Interesse em ${project.title}`}
            submitLabel="Enviar manifestação"
            isPersistenceConfigured={isPersistenceConfigured()}
          />
        </div>
      </div>
    </div>
  );
}
