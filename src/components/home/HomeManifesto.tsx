import Image from "next/image";
import Link from "next/link";
import type { ContentSectionRecord, SiteSettingsRecord } from "@/lib/types/domain";

interface HomeManifestoProps {
  manifesto?: ContentSectionRecord;
  settings: SiteSettingsRecord;
}

export function HomeManifesto({ manifesto, settings }: HomeManifestoProps) {
  const signature = manifesto?.title ?? settings.tagline;
  const mission =
    manifesto?.subtitle ??
    "Promover conexões que contribuam para crescimento pessoal, emocional, profissional e empreendedor, levando conhecimento, acolhimento, oportunidades e inspiração.";
  const centralMessage =
    manifesto?.body ||
    "Uma conexão pode despertar um sonho, uma oportunidade pode mudar uma trajetória e uma história pode inspirar uma geração.";
  const portraitSrc = manifesto?.image_url ?? "/images/simone-rodrigues-retrato.webp";
  const portraitAlt =
    manifesto?.image_alt ??
    "Retrato editorial de Simone Rodrigues, idealizadora do movimento Conexão que Muda Vidas";

  return (
    <section
      aria-labelledby="home-manifesto-heading"
      className="border-y border-border-subtle/80 bg-surface py-16 lg:py-24"
    >
      <div className="safe-x mx-auto grid max-w-[1260px] grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold tracking-[0.2em] text-gold-deep uppercase">
            {manifesto?.eyebrow ?? "Nosso propósito"}
          </p>
          <div className="mt-2.5 h-[2px] w-12 bg-gold" aria-hidden="true" />

          <h2
            id="home-manifesto-heading"
            className="mt-5 font-editorial text-3xl leading-[1.12] font-semibold text-ink sm:text-4xl lg:text-[2.85rem]"
          >
            {signature}
          </h2>

          <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-ink-soft sm:text-[1.05rem]">
            {mission}
          </p>

          <div className="mt-6 rounded-r-[12px] border-l-[3px] border-gold bg-canvas/75 px-5 py-4">
            <p className="font-editorial text-xl leading-snug font-medium text-ink sm:text-2xl">
              {centralMessage}
            </p>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={manifesto?.cta_secondary_href ?? "/sobre"}
              className="btn-secondary text-sm"
            >
              {manifesto?.cta_secondary_label ?? "Ler o manifesto completo"}
            </Link>
            <Link
              href={manifesto?.cta_primary_href ?? "/sobre#idealizadora"}
              className="inline-flex min-h-[46px] items-center gap-2 px-2 text-sm font-semibold text-gold-deep underline decoration-gold decoration-2 underline-offset-4 transition-colors hover:text-ink"
            >
              <span>{manifesto?.cta_primary_label ?? "Conheça a idealizadora"}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <aside className="overflow-hidden rounded-[14px] border border-ink bg-canvas p-4 sm:p-5">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[10px] border border-border-subtle bg-sand">
              <Image
                src={portraitSrc}
                alt={portraitAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 38vw"
                className="object-cover object-top"
              />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-1">
              <div>
                <p className="text-[0.72rem] font-semibold tracking-[0.18em] text-gold-deep uppercase">
                  Idealização
                </p>
                <p className="font-editorial text-2xl font-semibold text-ink">
                  Simone Rodrigues
                </p>
              </div>
              <Link
                href="/sobre#idealizadora"
                className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-ink underline decoration-gold underline-offset-4 hover:text-gold-deep"
              >
                <span>Ver trajetória</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
