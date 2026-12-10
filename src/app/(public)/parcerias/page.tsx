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
  title: "Parcerias",
  description:
    "Espaço aberto para conversas sobre parcerias editoriais, institucionais e projetos ligados a Conexões que Mudam Vidas.",
  alternates: { canonical: "/parcerias" },
};

export default async function ParceriasPage() {
  const [sections, books, partnershipProjects] = await Promise.all([
    getPublicSections("parcerias"),
    getPublicBooks(),
    getPublicProjects("parceria"),
  ]);
  const main = sections.main;

  return (
    <div className="bg-canvas py-14 sm:py-20">
      <div className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8">
        <EditorialSectionHeader
          align="left"
          headingLevel="h1"
          eyebrow={main?.eyebrow ?? "Parcerias"}
          title={main?.title ?? "Caminhos construídos em conjunto"}
          subtitle={main?.subtitle}
        />

        {main?.body ? (
          <p className="mt-5 max-w-[65ch] text-base leading-relaxed text-ink-soft">
            {main.body}
          </p>
        ) : null}

        {partnershipProjects.length > 0 ? (
          <section className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {partnershipProjects.map((item) => (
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

        <div id="formulario-parceria" className="mt-12 max-w-2xl">
          <InquiryForm
            defaultCategory="parceria"
            books={books}
            sourcePath="/parcerias"
            ctaOrigin="pagina_parcerias"
            heading="Apresentar proposta de parceria"
            description="Compartilhe uma visão inicial da iniciativa, da instituição ou do projeto e informe como prefere receber retorno."
            submitLabel="Enviar proposta de parceria"
            showOrganizationField
            isPersistenceConfigured={isPersistenceConfigured()}
          />
        </div>
      </div>
    </div>
  );
}
