import Image from "next/image";
import Link from "next/link";
import type { ContentSectionRecord, SiteSettingsRecord } from "@/lib/types/domain";

interface HomeHeroProps {
  hero?: ContentSectionRecord;
  settings: SiteSettingsRecord;
}

function splitHeroSentences(title: string): string[] {
  const trimmed = title.trim();
  const sentences = trimmed
    .split(/\.\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s, idx, arr) =>
      idx < arr.length - 1 || trimmed.endsWith(".")
        ? s.endsWith(".")
          ? s
          : `${s}.`
        : s
    );
  return sentences.length > 0 ? sentences : [trimmed];
}

export function HomeHero({ hero, settings }: HomeHeroProps) {
  const heroTitle =
    hero?.title ??
    "Uma conexão pode mudar uma história. E muitas conexões podem transformar vidas.";
  const sentences = splitHeroSentences(heroTitle);

  return (
    <section className="relative overflow-hidden bg-canvas xl:flex xl:min-h-[560px] xl:items-center">
      {/* Linha dourada fina cruzando suavemente da área editorial para o arco da imagem */}
      <svg
        viewBox="0 0 1280 560"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden h-full w-full opacity-75 xl:block"
        preserveAspectRatio="none"
      >
        <path
          d="M500 560 C550 335, 675 135, 905 -10"
          stroke="#D6A441"
          strokeWidth="1.25"
        />
      </svg>

      <div className="safe-x relative z-10 mx-auto w-full max-w-[1260px] py-10 sm:py-12 md:py-14 xl:py-20">
        <div className="grid grid-cols-1 xl:grid-cols-12">
          <div className="xl:col-span-6 xl:pr-10">
            <p className="text-xs font-semibold tracking-[0.2em] text-gold-deep uppercase">
              {hero?.eyebrow ?? settings.brand_signature}
            </p>
            <div className="mt-2.5 h-[2px] w-14 bg-gold" aria-hidden="true" />

            <h1 className="mt-6 font-editorial text-[clamp(2.1rem,1.3rem+3.6vw,3.7rem)] leading-[1.06] font-semibold tracking-[-0.015em] text-ink">
              {sentences.map((sentence, index) => (
                <span key={index} className="block">
                  {sentence}
                </span>
              ))}
            </h1>

            <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-ink-soft sm:text-[1.06rem]">
              {hero?.subtitle ??
                "Um movimento que aproxima pessoas, talentos, conhecimento e oportunidades para gerar crescimento pessoal, profissional e impacto social."}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href={hero?.cta_primary_href ?? "/sobre"}
                className="btn-primary"
              >
                {hero?.cta_primary_label ?? "Conheça o movimento"}
              </Link>
              <Link
                href={hero?.cta_secondary_href ?? "/contato?assunto=participar"}
                className="btn-secondary"
              >
                {hero?.cta_secondary_label ?? "Faça parte"}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Imagem editorial quente do caderno: abaixo do texto até 1279px; meia-tela em arco elíptico no xl+ */}
      <div className="safe-x mx-auto mb-10 w-full max-w-[1260px] xl:contents">
        <div className="relative aspect-[4/3] w-full md:aspect-[16/9] md:max-h-[460px] xl:absolute xl:inset-y-0 xl:right-0 xl:aspect-auto xl:max-h-none xl:w-1/2">
          <div
            aria-hidden="true"
            className="hero-arch-ring pointer-events-none absolute -inset-1.5 border-t-[1.5px] border-l-[1.5px] border-gold/85 xl:inset-y-0 xl:right-0 xl:-left-3"
          />
          <div className="hero-arch-mask relative h-full w-full overflow-hidden bg-sand">
            <Image
              src={hero?.image_url ?? "/images/ambiente-hero-caderno.jpg"}
              alt={
                hero?.image_alt ??
                "Caderno aberto sobre linho bege com caneta dourada sob luz natural"
              }
              fill
              preload
              fetchPriority="high"
              sizes="(max-width: 1279px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
