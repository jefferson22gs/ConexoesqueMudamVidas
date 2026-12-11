import type { Metadata } from "next";
import Link from "next/link";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { InquiryForm } from "@/components/InquiryForm";
import { StatusBadge } from "@/components/platform/StatusBadge";
import { isPersistenceConfigured } from "@/lib/env";
import {
  getPublicBooks,
  getPublicProjects,
  getPublicSections,
} from "@/lib/repositories/content-repository";
import { canonicalFor } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Coautoria — Livro Coletivo Conexão que Muda Vidas",
  description:
    "Conheça a proposta editorial do futuro livro coletivo Conexão que Muda Vidas, sua estrutura em seis partes e como manifestar interesse em coautoria.",
  alternates: canonicalFor("/coautoria"),
};

const DEFAULT_PARTS = [
  "I — A conexão começa dentro de nós.",
  "II — Histórias que transformam.",
  "III — Conhecimento que abre portas.",
  "IV — Empreender, realizar e conquistar.",
  "V — Mulheres que inspiram e transformam.",
  "VI — Conexões que deixam legados.",
];

const DEFAULT_CHAPTER_STRUCTURE = [
  "Apresentação pessoal",
  "Minha história",
  "O maior desafio",
  "A transformação",
  "Propósito",
  "Mensagem",
  "Reflexão ou exercício (opcional)",
];

const DEFAULT_FLOW = [
  "Conhecer a proposta editorial",
  "Enviar manifestação de interesse pelo formulário",
  "Registro e triagem no painel da iniciativa",
  "Contato humano para alinhamento quando o projeto avançar",
];

function readStringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback;
  const cleaned = value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
  return cleaned.length > 0 ? cleaned : fallback;
}

export default async function CoautoriaPage() {
  const [sections, books, coauthorshipProjects] = await Promise.all([
    getPublicSections("coautoria"),
    getPublicBooks(),
    getPublicProjects("coautoria"),
  ]);

  const main = sections.main;
  const paragraphs = (main?.body ?? "").split("\n\n").filter(Boolean);
  const parts = readStringArray(main?.metadata?.parts, DEFAULT_PARTS);
  const chapterStructure = readStringArray(
    main?.metadata?.chapter_structure,
    DEFAULT_CHAPTER_STRUCTURE
  );
  const flow = readStringArray(main?.metadata?.flow, DEFAULT_FLOW);

  const collectiveBook =
    books.find((b) => b.slug === "conexao-que-muda-vidas") ?? null;

  return (
    <div className="bg-canvas py-14 sm:py-20">
      <div className="mx-auto max-w-[1100px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status="proposto" />
          <span className="text-xs font-medium text-muted">
            Obra coletiva em planejamento · Sem editora ou lançamento confirmado
          </span>
        </div>

        <div className="mt-4">
          <EditorialSectionHeader
            align="left"
            headingLevel="h1"
            eyebrow={main?.eyebrow ?? "Proposta editorial · Livro coletivo"}
            title={main?.title ?? "Conexão que Muda Vidas"}
            subtitle={
              main?.subtitle ??
              "Histórias, experiências e oportunidades que despertam propósitos e transformam trajetórias"
            }
          />
        </div>

        <div className="mt-6 max-w-[68ch] space-y-4 text-base leading-relaxed text-ink-soft">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <div className="mt-6 rounded-[12px] border border-gold/70 bg-surface p-5 text-sm leading-relaxed text-ink-soft">
          <strong className="font-semibold text-ink">
            Transparência editorial:
          </strong>{" "}
          esta página apresenta uma proposta editorial em planejamento, com
          possibilidade de coordenação editorial por Simone Rodrigues. Não há
          contrato, editora, data de lançamento ou condição comercial confirmada. O
          formulário abaixo não aceita pagamento nem promete vaga, seleção ou
          publicação.
        </div>

        {/* Estrutura proposta em seis partes */}
        <section
          aria-labelledby="partes-livro-heading"
          className="mt-12 rounded-[14px] border border-ink bg-surface p-6 sm:p-8"
        >
          <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
            Arquitetura temática sugerida
          </p>
          <h2
            id="partes-livro-heading"
            className="mt-1.5 font-editorial text-3xl font-semibold text-ink"
          >
            Estrutura proposta em seis partes
          </h2>
          <p className="mt-2 text-sm text-muted">
            Organização editorial preliminar para acolher histórias diversas com
            unidade temática.
          </p>

          <ol className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {parts.map((part, index) => (
              <li
                key={part}
                className="rounded-[10px] border border-border-subtle bg-canvas/70 p-4"
              >
                <span className="text-xs font-semibold tracking-[0.14em] text-gold-deep uppercase">
                  Parte {index + 1}
                </span>
                <p className="mt-1.5 font-editorial text-xl leading-snug font-semibold text-ink">
                  {part}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Proposta de capítulo + Fluxo de interesse */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section
            aria-labelledby="capitulo-heading"
            className="rounded-[14px] border border-ink bg-surface p-6 sm:p-8 lg:col-span-6"
          >
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
              Proposta editorial de capítulo
            </p>
            <h2
              id="capitulo-heading"
              className="mt-1.5 font-editorial text-2xl font-semibold text-ink sm:text-3xl"
            >
              Sugestão de fio condutor
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Referência editorial sugerida para orientar a escrita — apresentada como
              proposta de trabalho, não como regulamento jurídico fechado.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-ink-soft">
              {chapterStructure.map((item, idx) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-gold bg-canvas text-[0.7rem] font-semibold text-gold-deep">
                    {idx + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="fluxo-coautoria-heading"
            className="rounded-[14px] border border-ink bg-surface p-6 sm:p-8 lg:col-span-6"
          >
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
              Como participar
            </p>
            <h2
              id="fluxo-coautoria-heading"
              className="mt-1.5 font-editorial text-2xl font-semibold text-ink sm:text-3xl"
            >
              Fluxo de manifestação de interesse
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Todo o acompanhamento acontece com transparência e conversa humana antes
              de qualquer definição formal.
            </p>
            <ol className="mt-5 space-y-3 text-sm text-ink-soft">
              {flow.map((step, idx) => (
                <li
                  key={step}
                  className="flex items-start gap-3 rounded-[10px] border border-border-subtle bg-canvas/60 px-3.5 py-2.5"
                >
                  <span className="font-editorial text-xl leading-none font-semibold text-gold-deep">
                    0{idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Projetos de coautoria publicados — exibidos somente quando aprovados no painel */}
        {coauthorshipProjects.length > 0 ? (
          <section className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {coauthorshipProjects.map((project) => (
              <article
                key={project.id}
                className="rounded-[12px] border border-ink bg-surface p-6"
              >
                <StatusBadge status={project.project_state} />
                <h2 className="mt-2 font-editorial text-2xl font-semibold text-ink">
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
            defaultBookSlug={collectiveBook?.slug ?? "conexao-que-muda-vidas"}
            sourcePath="/coautoria"
            ctaOrigin="pagina_coautoria"
            heading="Manifestar interesse em coautoria"
            description="Deixe seu contato e, se desejar, compartilhe em poucas linhas a história ou temática que gostaria de desenvolver."
            submitLabel="Registrar interesse em coautoria"
            disclaimer="O envio registra apenas sua manifestação de interesse — não implica cobrança, contrato, vaga reservada, seleção ou publicação garantida, e não solicita manuscritos nem documentos."
            isPersistenceConfigured={isPersistenceConfigured()}
          />
        </div>
      </div>
    </div>
  );
}
