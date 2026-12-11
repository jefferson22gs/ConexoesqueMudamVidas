import type { Metadata } from "next";
import Image from "next/image";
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
  title: "Palestras",
  description:
    "Proponha uma palestra com Simone Rodrigues para instituições, empresas, encontros educacionais, empreendedores e comunidades.",
  alternates: canonicalFor("/palestras"),
};

export default async function PalestrasPage() {
  const [sections, books, lectureProjects] = await Promise.all([
    getPublicSections("palestras"),
    getPublicBooks(),
    getPublicProjects("palestra"),
  ]);
  const main = sections.main;
  const themes = Array.isArray(main?.metadata?.themes)
    ? (main.metadata.themes as string[]).filter(
        (t) => typeof t === "string" && t.trim()
      )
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
              title={
                main?.title ??
                "Leve essa conversa para sua instituição, evento ou comunidade"
              }
              subtitle={main?.subtitle}
            />
            {main?.body ? (
              <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-ink-soft">
                {main.body}
              </p>
            ) : null}

            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#formulario-palestra" className="btn-primary">
                Propor palestra
              </a>
              <Link href="/encontros" className="btn-secondary">
                Conhecer os encontros
              </Link>
            </div>

            {themes.length > 0 ? (
              <div className="mt-8">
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
              <div className="mx-auto relative aspect-[4/5] w-full max-w-[440px] overflow-hidden rounded-[14px] border border-ink bg-sand lg:mr-0 lg:ml-auto">
                <Image
                  src={main.image_url}
                  alt={
                    main.image_alt ??
                    "Simone Rodrigues ao microfone durante uma palestra"
                  }
                  fill
                  preload
                  fetchPriority="high"
                  sizes="(max-width: 1024px) 90vw, 440px"
                  className="object-cover object-[50%_18%]"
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
                <StatusBadge status={item.project_state} />
                <h2 className="mt-2 font-editorial text-2xl font-semibold text-ink">
                  <Link
                    href={`/projetos/${item.slug}`}
                    className="hover:text-gold-deep"
                  >
                    {item.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {item.summary}
                </p>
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
            heading="Propor palestra"
            description="Conte brevemente sobre o encontro, o público, a instituição, a cidade ou o período estimado. Não é necessário ter toda a logística definida agora."
            submitLabel="Propor palestra"
            disclaimer="O envio registra seu convite ou proposta de palestra para retorno posterior — não confirma data, agenda ou contratação automática."
            showLectureFields
            isPersistenceConfigured={isPersistenceConfigured()}
          />
        </div>
      </div>
    </div>
  );
}
