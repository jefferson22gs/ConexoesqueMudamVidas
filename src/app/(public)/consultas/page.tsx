import type { Metadata } from "next";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { InquiryForm } from "@/components/InquiryForm";
import { isPersistenceConfigured } from "@/lib/env";
import {
  getPublicBooks,
  getPublicProjects,
  getPublicSections,
} from "@/lib/repositories/content-repository";

export const metadata: Metadata = {
  title: "Consultas",
  description:
    "Solicite informações sobre disponibilidade e escopo de consultas relacionadas ao projeto Conexões que Mudam Vidas.",
  alternates: { canonical: "/consultas" },
};

export default async function ConsultasPage() {
  const [sections, books, consultationProjects] = await Promise.all([
    getPublicSections("consultas"),
    getPublicBooks(),
    getPublicProjects("consulta"),
  ]);
  const main = sections.main;

  return (
    <div className="bg-canvas py-14 sm:py-20">
      <div className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8">
        <EditorialSectionHeader
          align="left"
          headingLevel="h1"
          eyebrow={main?.eyebrow ?? "Consultas"}
          title={main?.title ?? "Informações sobre atendimentos e consultas"}
          subtitle={main?.subtitle}
        />

        {main?.body ? (
          <p className="mt-5 max-w-[65ch] text-base leading-relaxed text-ink-soft">
            {main.body}
          </p>
        ) : null}

        {consultationProjects.length > 0 ? (
          <section className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {consultationProjects.map((item) => (
              <article
                key={item.id}
                className="rounded-[12px] border border-ink bg-surface p-6"
              >
                <h2 className="font-editorial text-2xl font-semibold text-ink">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.summary}</p>
              </article>
            ))}
          </section>
        ) : null}

        <div id="formulario-consulta" className="mt-12 max-w-2xl">
          <InquiryForm
            defaultCategory="consulta"
            books={books}
            sourcePath="/consultas"
            ctaOrigin="pagina_consultas"
            heading="Solicitar informações sobre consultas"
            description="Deixe seu nome e seu canal preferido para receber retorno sobre escopo, formato e disponibilidade."
            submitLabel="Manifestar interesse em consultas"
            disclaimer="O envio registra seu pedido de informação e não configura agendamento automático ou contratação."
            isPersistenceConfigured={isPersistenceConfigured()}
          />
        </div>
      </div>
    </div>
  );
}
