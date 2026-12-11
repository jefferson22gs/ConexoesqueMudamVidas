import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InquiryForm } from "@/components/InquiryForm";
import { StatusBadge } from "@/components/platform/StatusBadge";
import { isPersistenceConfigured } from "@/lib/env";
import {
  getPublicBooks,
  getPublicPillars,
  getPublicProgramAreas,
  getPublicProjectBySlug,
} from "@/lib/repositories/content-repository";
import { sanitizeExternalUrl } from "@/lib/security/urls";
import { canonicalFor } from "@/lib/seo";
import type { InquiryCategory, ProjectCategory } from "@/lib/types/domain";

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
    alternates: canonicalFor(`/projetos/${project.slug}`),
  };
}

const PROJECT_TO_INQUIRY_CATEGORY: Record<ProjectCategory, InquiryCategory> = {
  coautoria: "coautoria",
  palestra: "palestra",
  parceria: "parceria",
  iniciativa: "iniciativa",
  consulta: "geral",
};

export default async function ProjetoDetalhePage({ params }: PageProps) {
  const { slug } = await params;
  const [project, books, pillars, programAreas] = await Promise.all([
    getPublicProjectBySlug(slug),
    getPublicBooks(),
    getPublicPillars(),
    getPublicProgramAreas(),
  ]);

  if (!project) {
    notFound();
  }

  const safeCtaUrl = sanitizeExternalUrl(project.cta_url);
  const linkedPillar = project.pillar_id
    ? pillars.find((p) => p.id === project.pillar_id) ?? null
    : null;
  const linkedArea = project.program_area_id
    ? programAreas.find((a) => a.id === project.program_area_id) ?? null
    : null;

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
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusBadge status={project.project_state} />
            {linkedPillar ? (
              <Link
                href={`/pilares/${linkedPillar.slug}`}
                className="text-xs font-semibold text-gold-deep underline underline-offset-4 hover:text-ink"
              >
                Pilar: {linkedPillar.title}
              </Link>
            ) : null}
            {linkedArea ? (
              <Link
                href={linkedArea.href}
                className="text-xs font-medium text-muted hover:text-ink hover:underline"
              >
                · Frente: {linkedArea.title}
              </Link>
            ) : null}
          </div>

          <div className="mt-3 h-[2px] w-12 bg-gold" aria-hidden="true" />
          <h1 className="mt-4 font-editorial text-4xl leading-tight font-semibold text-ink sm:text-5xl">
            {project.title}
          </h1>
          <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-ink-soft">
            {project.summary}
          </p>

          {project.participants || project.responsible || project.locality ? (
            <dl className="mt-5 grid grid-cols-1 gap-3 rounded-[10px] border border-border-subtle bg-canvas/65 p-4 text-sm sm:grid-cols-2">
              {project.responsible ? (
                <div>
                  <dt className="text-xs font-semibold tracking-wider text-muted uppercase">
                    Responsável confirmado
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink">
                    {project.responsible}
                  </dd>
                </div>
              ) : null}
              {project.locality ? (
                <div>
                  <dt className="text-xs font-semibold tracking-wider text-muted uppercase">
                    Localidade
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink">{project.locality}</dd>
                </div>
              ) : null}
              {project.participants ? (
                <div className="sm:col-span-2">
                  <dt className="text-xs font-semibold tracking-wider text-muted uppercase">
                    Participação
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink">
                    {project.participants}
                  </dd>
                </div>
              ) : null}
            </dl>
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
            defaultCategory={PROJECT_TO_INQUIRY_CATEGORY[project.category]}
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
