import type { Metadata } from "next";
import Link from "next/link";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { PillarIcon } from "@/components/platform/PillarIcon";
import {
  getPublicPillars,
  getPublicSections,
} from "@/lib/repositories/content-repository";
import { canonicalFor } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Pilares do Movimento",
  description:
    "Conheça os seis pilares do movimento Conexão que Muda Vidas: Direito e cidadania, Conexões, Empreendedorismo, Empoderamento, Crescimento pessoal e Transformação social.",
  alternates: canonicalFor("/pilares"),
};

export default async function PilaresPage() {
  const [sections, pillars] = await Promise.all([
    getPublicSections("pilares"),
    getPublicPillars(),
  ]);
  const main = sections.main;

  return (
    <div className="bg-canvas py-14 sm:py-20">
      <div className="safe-x mx-auto max-w-[1260px]">
        <EditorialSectionHeader
          headingLevel="h1"
          eyebrow={main?.eyebrow ?? "Seis pilares do movimento"}
          title={main?.title ?? "Os fundamentos que orientam cada conexão"}
          subtitle={main?.subtitle}
        />

        {main?.body ? (
          <p className="mx-auto mt-5 max-w-[66ch] text-center text-base leading-relaxed text-ink-soft">
            {main.body}
          </p>
        ) : null}

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {pillars.map((pillar, index) => (
            <article
              key={pillar.id}
              className="flex flex-col justify-between rounded-[14px] border border-ink bg-surface p-6 sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-gold/75 bg-canvas text-gold-deep">
                    <PillarIcon iconKey={pillar.icon_key} size={24} />
                  </div>
                  <span className="text-xs font-semibold tracking-[0.18em] text-muted uppercase">
                    Pilar 0{index + 1}
                  </span>
                </div>

                <h2 className="mt-5 font-editorial text-3xl leading-tight font-semibold text-ink">
                  <Link
                    href={`/pilares/${pillar.slug}`}
                    className="hover:text-gold-deep"
                  >
                    {pillar.title}
                  </Link>
                </h2>

                <p className="mt-2.5 text-base leading-relaxed text-ink-soft">
                  {pillar.short_description}
                </p>

                {pillar.disclaimer ? (
                  <p className="mt-4 rounded-[10px] border border-gold/65 bg-canvas/80 px-3.5 py-2.5 text-xs leading-relaxed text-ink">
                    {pillar.disclaimer}
                  </p>
                ) : null}
              </div>

              <div className="mt-6">
                <Link
                  href={`/pilares/${pillar.slug}`}
                  className="btn-secondary text-sm"
                >
                  Conhecer este pilar
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-14 rounded-[14px] border border-border-subtle bg-surface p-6 text-center sm:p-8">
          <p className="font-editorial text-2xl font-semibold text-ink sm:text-3xl">
            Tem uma ideia alinhada a um dos seis pilares?
          </p>
          <p className="mx-auto mt-2 max-w-[58ch] text-sm leading-relaxed text-muted sm:text-base">
            O movimento recebe propostas de palestras educativas, encontros, parcerias e
            ações comunitárias para análise conjunta.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/contato?assunto=iniciativa" className="btn-primary text-sm">
              Propor uma iniciativa
            </Link>
            <Link href="/parcerias" className="btn-secondary text-sm">
              Quero ser parceiro
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
