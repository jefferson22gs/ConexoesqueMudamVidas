import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { JsonLd } from "@/components/JsonLd";
import { getSiteUrl } from "@/lib/env";
import {
  getPublicSections,
  getPublicSiteSettings,
} from "@/lib/repositories/content-repository";
import { canonicalFor } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Sobre o Movimento",
  description:
    "Conheça a essência, a missão, a visão, os valores e a idealizadora do movimento Conexão que Muda Vidas.",
  alternates: canonicalFor("/sobre"),
};

export default async function SobrePage() {
  const [settings, sections] = await Promise.all([
    getPublicSiteSettings(),
    getPublicSections("sobre"),
  ]);

  const main = sections.main;
  const missao = sections.missao;
  const visao = sections.visao;
  const valores = sections.valores;
  const idealizadora = sections.idealizadora;

  const mainParagraphs = (main?.body ?? "").split("\n\n").filter(Boolean);
  const founderParagraphs = (idealizadora?.body ?? "").split("\n\n").filter(Boolean);
  const valuesList = (valores?.body ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const siteUrl = getSiteUrl();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: "Simone Rodrigues",
          url: `${siteUrl}/sobre`,
          description: settings.tagline,
        }}
      />

      {/* Manifesto e história da iniciativa */}
      <section id="manifesto" className="bg-canvas py-14 sm:py-20">
        <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <EditorialSectionHeader
                align="left"
                headingLevel="h1"
                eyebrow={main?.eyebrow ?? "O Movimento"}
                title={
                  main?.title ??
                  "Conexão, conhecimento e oportunidades que transformam trajetórias"
                }
                subtitle={main?.subtitle}
              />

              <div className="mt-6 max-w-[65ch] space-y-4 text-base leading-relaxed text-ink-soft">
                {mainParagraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href={main?.cta_primary_href ?? "/pilares"}
                  className="btn-primary"
                >
                  {main?.cta_primary_label ?? "Explorar os seis pilares"}
                </Link>
                <Link
                  href={main?.cta_secondary_href ?? "/contato?assunto=participar"}
                  className="btn-secondary"
                >
                  {main?.cta_secondary_label ?? "Faça parte"}
                </Link>
              </div>
            </div>

            <aside className="rounded-[14px] border border-ink bg-surface p-7 sm:p-9 lg:col-span-5">
              <p className="text-xs font-semibold tracking-[0.2em] text-gold-deep uppercase">
                {settings.brand_signature}
              </p>
              <div className="mt-2.5 h-[2px] w-12 bg-gold" aria-hidden="true" />
              <p className="mt-5 font-editorial text-3xl leading-snug font-semibold text-ink">
                “{settings.tagline}”
              </p>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                Uma conexão pode despertar um sonho, uma oportunidade pode mudar uma
                trajetória e uma história pode inspirar uma geração.
              </p>
              <div className="mt-6 border-t border-border-subtle pt-4 text-xs leading-relaxed text-muted">
                Conexão que Muda Vidas atua como movimento e iniciativa institucional em
                construção contínua, reunindo literatura, encontros, desenvolvimento
                humano, empreendedorismo e impacto social.
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Missão, Visão e Valores */}
      <section
        aria-labelledby="mvv-heading"
        className="border-y border-border-subtle bg-surface py-14 sm:py-20"
      >
        <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
          <EditorialSectionHeader
            eyebrow="Identidade institucional"
            title="Missão, visão e valores"
            subtitle="Os princípios que orientam cada decisão editorial, encontro, parceria e iniciativa comunitária."
          />

          <h2 id="mvv-heading" className="sr-only">
            Missão, visão e valores do movimento
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <article className="rounded-[14px] border border-ink bg-canvas/70 p-7 lg:col-span-6">
              <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
                {missao?.eyebrow ?? "Missão"}
              </p>
              <div className="mt-2 h-[2px] w-10 bg-gold" aria-hidden="true" />
              <h3 className="mt-4 font-editorial text-2xl font-semibold text-ink sm:text-3xl">
                {missao?.title ?? "Promover conexões que impulsionam crescimento real"}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-ink-soft">
                {missao?.body ??
                  "Promover conexões que contribuam para crescimento pessoal, emocional, profissional e empreendedor, levando conhecimento, acolhimento, oportunidades e inspiração."}
              </p>
            </article>

            <article className="rounded-[14px] border border-ink bg-canvas/70 p-7 lg:col-span-6">
              <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
                {visao?.eyebrow ?? "Visão"}
              </p>
              <div className="mt-2 h-[2px] w-10 bg-gold" aria-hidden="true" />
              <h3 className="mt-4 font-editorial text-2xl font-semibold text-ink sm:text-3xl">
                {visao?.title ??
                  "Tornar-se referência em conexões e desenvolvimento humano"}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-ink-soft">
                {visao?.body ??
                  "Tornar-se um projeto reconhecido por conectar pessoas, desenvolver potencialidades e promover transformações reais."}
              </p>
            </article>

            <article className="rounded-[14px] border border-ink bg-canvas/70 p-7 lg:col-span-12">
              <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
                {valores?.eyebrow ?? "Valores"}
              </p>
              <div className="mt-2 h-[2px] w-10 bg-gold" aria-hidden="true" />
              <h3 className="mt-4 font-editorial text-2xl font-semibold text-ink sm:text-3xl">
                {valores?.title ?? "Princípios que sustentam cada iniciativa"}
              </h3>
              <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {valuesList.map((value) => (
                  <li
                    key={value}
                    className="flex items-center gap-2.5 rounded-[10px] border border-border-subtle bg-surface px-4 py-3 text-sm font-medium text-ink"
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full bg-gold"
                      aria-hidden="true"
                    />
                    <span>{value}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>

      {/* Idealizadora */}
      <section
        id="idealizadora"
        aria-labelledby="idealizadora-heading"
        className="bg-canvas py-14 sm:py-20"
      >
        <div className="mx-auto grid max-w-[1260px] grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[400px] overflow-hidden rounded-[14px] border border-ink bg-surface">
              <Image
                src={idealizadora?.image_url ?? "/images/simone-rodrigues-retrato.webp"}
                alt={
                  idealizadora?.image_alt ??
                  "Simone Rodrigues, idealizadora de Conexão que Muda Vidas"
                }
                fill
                sizes="(max-width: 1024px) 92vw, 400px"
                className="object-cover object-top"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.2em] text-gold-deep uppercase">
              {idealizadora?.eyebrow ?? "Idealização"}
            </p>
            <div className="mt-2 h-[2px] w-12 bg-gold" aria-hidden="true" />
            <h2
              id="idealizadora-heading"
              className="mt-4 font-editorial text-4xl leading-tight font-semibold text-ink sm:text-5xl"
            >
              {idealizadora?.title ?? "Simone Rodrigues"}
            </h2>
            {idealizadora?.subtitle ? (
              <p className="mt-2 font-editorial text-xl italic text-muted">
                {idealizadora.subtitle}
              </p>
            ) : null}

            <div className="mt-5 max-w-[65ch] space-y-4 text-base leading-relaxed text-ink-soft">
              {founderParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={idealizadora?.cta_primary_href ?? "/livros"}
                className="btn-primary"
              >
                {idealizadora?.cta_primary_label ?? "Conhecer os livros"}
              </Link>
              <Link
                href={idealizadora?.cta_secondary_href ?? "/contato"}
                className="btn-secondary"
              >
                {idealizadora?.cta_secondary_label ?? "Entrar em contato"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Galeria institucional com fotografias reais */}
      <section
        aria-labelledby="galeria-heading"
        className="border-t border-border-subtle bg-surface py-14 sm:py-20"
      >
        <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
          <EditorialSectionHeader
            align="left"
            eyebrow="Momentos reais"
            title="Simone Rodrigues em ação"
            subtitle="Registros institucionais de palestras e encontros presenciais do movimento."
          />

          <h2 id="galeria-heading" className="sr-only">
            Galeria institucional — Simone Rodrigues em ação
          </h2>

          <div className="mt-10 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <figure className="overflow-hidden rounded-[14px] border border-ink bg-canvas lg:col-span-5">
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-sand">
                <Image
                  src="/images/simone-rodrigues-palestrando.webp"
                  alt="Simone Rodrigues ao microfone durante uma palestra"
                  fill
                  sizes="(max-width: 1024px) 92vw, 42vw"
                  className="object-cover object-[50%_18%]"
                />
              </div>
              <figcaption className="border-t border-border-subtle px-5 py-3.5 text-sm font-medium text-ink-soft">
                Simone Rodrigues em palestra.
              </figcaption>
            </figure>

            <figure className="overflow-hidden rounded-[14px] border border-ink bg-canvas lg:col-span-7">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-sand">
                <Image
                  src="/images/simone-rodrigues-encontro-publico.webp"
                  alt="Simone Rodrigues conduzindo um encontro presencial com o público"
                  fill
                  sizes="(max-width: 1024px) 92vw, 58vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="border-t border-border-subtle px-5 py-3.5 text-sm font-medium text-ink-soft">
                Simone Rodrigues conduzindo um encontro presencial.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>
    </>
  );
}
