import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PillarIcon } from "@/components/platform/PillarIcon";
import { StatusBadge } from "@/components/platform/StatusBadge";
import {
  getPublicEvents,
  getPublicPillarBySlug,
  getPublicPillars,
  getPublicProjects,
  getPublicSocialActions,
} from "@/lib/repositories/content-repository";
import { canonicalFor } from "@/lib/seo";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const pillars = await getPublicPillars();
  return pillars.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const pillar = await getPublicPillarBySlug(slug);
  if (!pillar) return { title: "Pilar não encontrado" };
  return {
    title: pillar.title,
    description: pillar.short_description,
    alternates: canonicalFor(`/pilares/${pillar.slug}`),
  };
}

export default async function PilarDetalhePage({ params }: PageProps) {
  const { slug } = await params;
  const [pillar, allPillars, projects, events, socialActions] = await Promise.all([
    getPublicPillarBySlug(slug),
    getPublicPillars(),
    getPublicProjects(),
    getPublicEvents(),
    getPublicSocialActions(),
  ]);

  if (!pillar) {
    notFound();
  }

  const relatedProjects = projects.filter((p) => p.pillar_id === pillar.id);
  const relatedEvents = events.filter((e) => e.pillar_id === pillar.id);
  const relatedActions = socialActions.filter((a) => a.pillar_id === pillar.id);
  const hasRelated =
    relatedProjects.length > 0 ||
    relatedEvents.length > 0 ||
    relatedActions.length > 0;
  const paragraphs = pillar.body.split("\n\n").filter(Boolean);
  const otherPillars = allPillars.filter((p) => p.id !== pillar.id);

  return (
    <div className="bg-canvas py-12 sm:py-16">
      <div className="safe-x mx-auto max-w-[1040px]">
        <nav aria-label="Caminho de navegação" className="mb-8 text-sm text-muted">
          <Link href="/" className="hover:text-ink hover:underline">
            Início
          </Link>{" "}
          /{" "}
          <Link href="/pilares" className="hover:text-ink hover:underline">
            Pilares
          </Link>{" "}
          / <span className="font-medium text-ink">{pillar.title}</span>
        </nav>

        <article className="rounded-[16px] border border-ink bg-surface p-6 sm:p-10">
          <div className="flex items-center gap-4">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-gold bg-canvas text-gold-deep">
              <PillarIcon iconKey={pillar.icon_key} size={24} />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
                Pilar do movimento
              </p>
              <h1 className="mt-0.5 font-editorial text-4xl leading-tight font-semibold text-ink sm:text-5xl">
                {pillar.title}
              </h1>
            </div>
          </div>

          <p className="mt-5 max-w-[65ch] text-lg leading-relaxed text-ink">
            {pillar.short_description}
          </p>

          {paragraphs.length > 0 ? (
            <div className="mt-5 max-w-[65ch] space-y-4 text-base leading-relaxed text-ink-soft">
              {paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>
          ) : null}

          {pillar.disclaimer ? (
            <div
              role="note"
              className="mt-6 rounded-[12px] border border-gold bg-canvas px-5 py-4 text-sm leading-relaxed text-ink"
            >
              <strong className="font-semibold">Aviso importante:</strong>{" "}
              {pillar.disclaimer}
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contato?assunto=iniciativa" className="btn-primary text-sm">
              Propor uma iniciativa
            </Link>
            <Link href="/parcerias" className="btn-secondary text-sm">
              Quero ser parceiro
            </Link>
          </div>
        </article>

        {/* Projetos, eventos e ações publicados ligados a este pilar */}
        <section className="mt-12" aria-labelledby="iniciativas-pilar-heading">
          <h2
            id="iniciativas-pilar-heading"
            className="font-editorial text-3xl font-semibold text-ink"
          >
            Projetos, encontros e ações relacionados
          </h2>

          {hasRelated ? (
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
              {relatedProjects.map((project) => (
                <article
                  key={project.id}
                  className="rounded-[12px] border border-ink bg-surface p-6"
                >
                  <StatusBadge status={project.project_state} />
                  <h3 className="mt-3 font-editorial text-2xl font-semibold text-ink">
                    <Link
                      href={`/projetos/${project.slug}`}
                      className="hover:text-gold-deep"
                    >
                      {project.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm text-muted">{project.summary}</p>
                </article>
              ))}
              {relatedEvents.map((event) => (
                <article
                  key={event.id}
                  className="rounded-[12px] border border-ink bg-surface p-6"
                >
                  <StatusBadge status={event.event_status} />
                  <h3 className="mt-3 font-editorial text-2xl font-semibold text-ink">
                    <Link
                      href={`/eventos/${event.slug}`}
                      className="hover:text-gold-deep"
                    >
                      {event.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm text-muted">{event.description}</p>
                </article>
              ))}
              {relatedActions.map((action) => (
                <article
                  key={action.id}
                  className="rounded-[12px] border border-ink bg-surface p-6"
                >
                  <StatusBadge status={action.stage} />
                  <h3 className="mt-3 font-editorial text-2xl font-semibold text-ink">
                    {action.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted">{action.objective}</p>
                  <div className="mt-4">
                    <Link
                      href="/acoes-sociais"
                      className="text-sm font-semibold text-gold-deep underline underline-offset-4"
                    >
                      Ver em Ações sociais
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-[12px] border border-border-subtle bg-surface p-6 sm:p-8">
              <p className="text-base leading-relaxed text-ink-soft">
                As iniciativas deste pilar serão apresentadas aqui assim que confirmadas.
              </p>
              <div className="mt-5">
                <Link href="/contato?assunto=iniciativa" className="btn-secondary text-sm">
                  Propor uma iniciativa
                </Link>
              </div>
            </div>
          )}
        </section>

        {/* Navegação para os demais pilares */}
        <section className="mt-12 border-t border-border-subtle pt-8">
          <h2 className="font-editorial text-2xl font-semibold text-ink">
            Explore os outros pilares
          </h2>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {otherPillars.map((other) => (
              <Link
                key={other.id}
                href={`/pilares/${other.slug}`}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-sand/60"
              >
                <PillarIcon iconKey={other.icon_key} size={16} />
                <span>{other.title}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
