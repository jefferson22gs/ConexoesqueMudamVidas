import type { Metadata } from "next";
import Link from "next/link";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { StatusBadge } from "@/components/platform/StatusBadge";
import {
  getPublicPillars,
  getPublicProgramAreas,
  getPublicProjects,
  getPublicSections,
} from "@/lib/repositories/content-repository";
import { canonicalFor } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Frentes e Projetos",
  description:
    "Conheça as cinco frentes do movimento Conexão que Muda Vidas e os projetos publicados com seu estágio atual.",
  alternates: canonicalFor("/projetos"),
};

export default async function ProjetosPage() {
  const [sections, programAreas, publishedProjects, pillars] = await Promise.all([
    getPublicSections("projetos"),
    getPublicProgramAreas(),
    getPublicProjects(),
    getPublicPillars(),
  ]);

  const main = sections.main;
  const pillarById = new Map(pillars.map((p) => [p.id, p]));
  const areaById = new Map(programAreas.map((a) => [a.id, a]));

  return (
    <div className="bg-canvas py-14 sm:py-20">
      <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
        <EditorialSectionHeader
          headingLevel="h1"
          eyebrow={main?.eyebrow ?? "Frentes e projetos"}
          title={
            main?.title ??
            "Iniciativas em construção com transparência em cada etapa"
          }
          subtitle={
            main?.subtitle ??
            "Acompanhe as cinco frentes de atuação do movimento e os projetos publicados com seu estado atual."
          }
        />

        {/* Cinco frentes do movimento */}
        <section className="mt-12" aria-labelledby="frentes-movimento-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2
              id="frentes-movimento-heading"
              className="font-editorial text-3xl font-semibold text-ink"
            >
              Frentes do movimento
            </h2>
            <Link
              href="/pilares"
              className="text-sm font-semibold text-gold-deep underline underline-offset-4 hover:text-ink"
            >
              Ver os seis pilares →
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {programAreas.map((area) => (
              <article
                key={area.id}
                className="flex flex-col justify-between rounded-[12px] border border-ink bg-surface p-6"
              >
                <div>
                  <StatusBadge status={area.status} />
                  <h3 className="mt-3 font-editorial text-3xl font-semibold text-ink">
                    {area.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                    {area.summary}
                  </p>
                </div>
                <div className="mt-6">
                  <Link href={area.href} className="btn-secondary w-full text-sm">
                    Explorar frente
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Projetos específicos publicados */}
        <section
          className="mt-16 border-t border-border-subtle pt-14"
          aria-labelledby="projetos-publicados-heading"
        >
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2
              id="projetos-publicados-heading"
              className="font-editorial text-3xl font-semibold text-ink"
            >
              Projetos publicados
            </h2>
            <Link
              href="/contato?assunto=iniciativa"
              className="btn-primary text-sm"
            >
              Propor uma iniciativa
            </Link>
          </div>

          {publishedProjects.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {publishedProjects.map((project) => {
                const linkedPillar = project.pillar_id
                  ? pillarById.get(project.pillar_id)
                  : null;
                const linkedArea = project.program_area_id
                  ? areaById.get(project.program_area_id)
                  : null;

                return (
                  <article
                    key={project.id}
                    className="flex flex-col justify-between rounded-[12px] border border-ink bg-surface p-6"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={project.project_state} />
                        {linkedPillar ? (
                          <span className="text-xs font-medium text-muted">
                            Pilar: {linkedPillar.title}
                          </span>
                        ) : null}
                        {linkedArea ? (
                          <span className="text-xs font-medium text-muted">
                            · Frente: {linkedArea.title}
                          </span>
                        ) : null}
                      </div>

                      <h3 className="mt-3 font-editorial text-2xl font-semibold text-ink">
                        <Link
                          href={`/projetos/${project.slug}`}
                          className="hover:text-gold-deep"
                        >
                          {project.title}
                        </Link>
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                        {project.summary}
                      </p>

                      {project.locality || project.responsible ? (
                        <p className="mt-3 text-xs text-muted">
                          {[
                            project.locality ? `Localidade: ${project.locality}` : null,
                            project.responsible
                              ? `Responsável: ${project.responsible}`
                              : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      ) : null}
                    </div>

                    <div className="mt-5">
                      <Link
                        href={`/projetos/${project.slug}`}
                        className="btn-primary text-sm"
                      >
                        {project.cta_label ?? "Conhecer o projeto"}
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-6 rounded-[14px] border border-border-subtle bg-surface p-7 sm:p-9">
              <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
                Publicação responsável
              </p>
              <h3 className="mt-2 font-editorial text-2xl font-semibold text-ink">
                Novos projetos serão publicados à medida que forem confirmados
              </h3>
              <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-ink-soft">
                {main?.body ??
                  "Cada iniciativa sinaliza claramente seu estágio atual — de ideia e planejamento até ações abertas à participação ou concluídas."}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/contato?assunto=iniciativa"
                  className="btn-primary text-sm"
                >
                  Propor uma iniciativa
                </Link>
                <Link href="/parcerias" className="btn-secondary text-sm">
                  Conhecer caminhos de parceria
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
