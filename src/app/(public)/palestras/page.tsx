import type { Metadata } from "next";
import Image from "next/image";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { InquiryForm } from "@/components/InquiryForm";
import { isPersistenceConfigured } from "@/lib/env";
import {
  getPublicBooks,
  getPublicProjects,
  getPublicSections,
} from "@/lib/repositories/content-repository";

export const metadata: Metadata = {
  title: "Palestras",
  description:
    "Conheça a frente de palestras de Simone Rodrigues e envie um convite para o seu evento ou instituição.",
  alternates: { canonical: "/palestras" },
};

export default async function PalestrasPage() {
  const [sections, books, lectureProjects] = await Promise.all([
    getPublicSections("palestras"),
    getPublicBooks(),
    getPublicProjects("palestra"),
  ]);
  const main = sections.main;
  const themes = Array.isArray(main?.metadata?.themes)
    ? (main.metadata.themes as string[]).filter((t) => typeof t === "string" && t.trim())
    : [];

  return (
    <div className="bg-canvas py-14 sm:py-20">
      <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <EditorialSectionHeader
              align="left"
              headingLevel="h1"
              eyebrow={main?.eyebrow ?? "Palestras"}
              title={main?.title ?? "Leve essa conversa ao seu evento ou comunidade"}
              subtitle={main?.subtitle}
            />
            {main?.body ? (
              <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-ink-soft">
                {main.body}
              </p>
            ) : null}

            {themes.length > 0 ? (
              <div className="mt-6">
                <h2 className="font-editorial text-2xl font-semibold text-ink">
                  Temas confirmados
                </h2>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-ink-soft">
                  {themes.map((theme) => (
                    <li key={theme}>{theme}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          {main?.image_url ? (
            <div className="lg:col-span-5">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] border border-ink bg-sand">
                <Image
                  src={main.image_url}
                  alt={main.image_alt ?? "Microfone em pedestal sob luz dourada quente"}
                  fill
                  preload
                  fetchPriority="high"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
            </div>
          ) : null}
        </div>

        {lectureProjects.length > 0 ? (
          <section className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {lectureProjects.map((item) => (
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

        <div id="formulario-palestra" className="mx-auto mt-14 max-w-2xl">
          <InquiryForm
            defaultCategory="palestra"
            books={books}
            sourcePath="/palestras"
            ctaOrigin="pagina_palestras"
            heading="Convidar para uma palestra"
            description="Conte brevemente sobre o encontro, a organização, a cidade ou o período estimado. Não é necessário ter toda a logística definida agora."
            submitLabel="Convidar para uma palestra"
            showLectureFields
            isPersistenceConfigured={isPersistenceConfigured()}
          />
        </div>
      </div>
    </div>
  );
}
