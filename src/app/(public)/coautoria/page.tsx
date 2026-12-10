import type { Metadata } from "next";
import Link from "next/link";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { InquiryForm } from "@/components/InquiryForm";
import { isPersistenceConfigured } from "@/lib/env";
import {
  getPublicBooks,
  getPublicProjects,
  getPublicSections,
} from "@/lib/repositories/content-repository";

export const metadata: Metadata = {
  title: "Coautoria",
  description:
    "Conheça a proposta de projetos coletivos de coautoria para mulheres e registre seu interesse em participar.",
  alternates: { canonical: "/coautoria" },
};

export default async function CoautoriaPage() {
  const [sections, books, coauthorshipProjects] = await Promise.all([
    getPublicSections("coautoria"),
    getPublicBooks(),
    getPublicProjects("coautoria"),
  ]);
  const main = sections.main;
  const paragraphs = (main?.body ?? "").split("\n\n").filter(Boolean);

  return (
    <div className="bg-canvas py-14 sm:py-20">
      <div className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8">
        <EditorialSectionHeader
          align="left"
          headingLevel="h1"
          eyebrow={main?.eyebrow ?? "Projetos de coautoria"}
          title={main?.title ?? "Escrever em conjunto para dar voz a novas histórias"}
          subtitle={main?.subtitle}
        />

        <div className="mt-5 max-w-[65ch] space-y-4 text-base leading-relaxed text-ink-soft">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        {/* Projetos de coautoria publicados — exibidos somente quando aprovados no painel */}
        {coauthorshipProjects.length > 0 ? (
          <section className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {coauthorshipProjects.map((project) => (
              <article
                key={project.id}
                className="rounded-[12px] border border-ink bg-surface p-6"
              >
                <h2 className="font-editorial text-2xl font-semibold text-ink">
                  {project.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {project.summary}
                </p>
                <div className="mt-4">
                  <Link
                    href={`/projetos/${project.slug}`}
                    className="text-sm font-semibold text-gold-deep underline underline-offset-4 hover:text-ink"
                  >
                    Conhecer o projeto
                  </Link>
                </div>
              </article>
            ))}
          </section>
        ) : null}

        <div id="formulario-coautoria" className="mt-12 max-w-2xl">
          <InquiryForm
            defaultCategory="coautoria"
            books={books}
            sourcePath="/coautoria"
            ctaOrigin="pagina_coautoria"
            heading="Tenho interesse em participar"
            description="Deixe seu contato para receber informações quando novas diretrizes de coautoria forem abertas."
            submitLabel="Tenho interesse em participar"
            disclaimer="O envio registra apenas sua manifestação de interesse — não garante seleção ou publicação e não solicita manuscritos, documentos ou pagamentos."
            isPersistenceConfigured={isPersistenceConfigured()}
          />
        </div>
      </div>
    </div>
  );
}
