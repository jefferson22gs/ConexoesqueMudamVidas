import type { Metadata } from "next";
import Link from "next/link";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { getPublicProjects } from "@/lib/repositories/content-repository";

export const metadata: Metadata = {
  title: "Projetos",
  description:
    "Visão geral de todas as frentes e novas iniciativas de Conexão que Muda Vidas, com idealização de Simone Rodrigues.",
  alternates: { canonical: "/projetos" },
};

const CORE_FRONTS = [
  {
    title: "Livros",
    summary: "Obras autorais e em coautoria com páginas próprias e links oficiais confirmados.",
    href: "/livros",
    cta: "Explorar livros",
  },
  {
    title: "Mentorias",
    summary: "Propostas vinculadas a cada livro publicado no site, com registro de interesse.",
    href: "/mentorias",
    cta: "Conhecer mentorias",
  },
  {
    title: "Palestras",
    summary: "Canal aberto para convites de eventos, instituições, grupos e comunidades.",
    href: "/palestras",
    cta: "Convidar para palestra",
  },
  {
    title: "Eventos e Encontros",
    summary: "Encontros para mulheres e eventos para casais (com participação de casal convidado).",
    href: "/eventos",
    cta: "Ver encontros",
  },
  {
    title: "Coautoria",
    summary: "Projetos coletivos convidando mulheres a escrever capítulos em obras conjuntas.",
    href: "/coautoria",
    cta: "Conhecer coautoria",
  },
  {
    title: "Parcerias",
    summary: "Diálogo para colaborações editoriais, institucionais e em eventos.",
    href: "/parcerias",
    cta: "Propor parceria",
  },
  {
    title: "Consultas",
    summary: "Canal para informações sobre disponibilidade e escopo de consultas.",
    href: "/consultas",
    cta: "Consultar informações",
  },
];

export default async function ProjetosPage() {
  const customProjects = await getPublicProjects();

  return (
    <div className="bg-canvas py-14 sm:py-20">
      <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
        <EditorialSectionHeader
          headingLevel="h1"
          eyebrow="Ecossistema de projetos"
          title="Todas as frentes reunidas em um só lugar"
          subtitle="Escolha a iniciativa que mais conversa com o seu momento atual — e acompanhe novas frentes à medida que forem lançadas."
        />

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CORE_FRONTS.map((front) => (
            <article
              key={front.href}
              className="flex flex-col justify-between rounded-[12px] border border-ink bg-surface p-6"
            >
              <div>
                <h2 className="font-editorial text-3xl font-semibold text-ink">
                  {front.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {front.summary}
                </p>
              </div>
              <div className="mt-6">
                <Link href={front.href} className="btn-secondary w-full text-sm">
                  {front.cta}
                </Link>
              </div>
            </article>
          ))}
        </div>

        {customProjects.length > 0 ? (
          <section className="mt-16" aria-labelledby="novas-iniciativas-heading">
            <h2
              id="novas-iniciativas-heading"
              className="font-editorial text-3xl font-semibold text-ink"
            >
              Projetos em andamento
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {customProjects.map((project) => (
                <article
                  key={project.id}
                  className="rounded-[12px] border border-ink bg-surface p-6"
                >
                  <p className="text-xs font-semibold tracking-[0.14em] text-gold-deep uppercase">
                    {project.category}
                  </p>
                  <h3 className="mt-2 font-editorial text-2xl font-semibold text-ink">
                    <Link
                      href={`/projetos/${project.slug}`}
                      className="hover:text-gold-deep"
                    >
                      {project.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {project.summary}
                  </p>
                  <div className="mt-5">
                    <Link
                      href={`/projetos/${project.slug}`}
                      className="btn-primary text-sm"
                    >
                      {project.cta_label ?? "Conhecer o projeto"}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
