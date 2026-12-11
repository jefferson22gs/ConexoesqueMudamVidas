import Image from "next/image";
import Link from "next/link";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";

export function HomeTwoUniverses() {
  return (
    <section
      aria-labelledby="dois-universos-heading"
      className="bg-canvas py-16 lg:py-24"
    >
      <div className="safe-x mx-auto max-w-[1260px]">
        <EditorialSectionHeader
          eyebrow="Duas dimensões que se fortalecem"
          title="Literatura que inspira e um movimento que abre caminhos"
          subtitle="Histórias registradas em livros e conexões vivas em comunidade caminham juntas sob a mesma identidade."
        />

        <div className="mt-12 space-y-8">
          {/* Universo A — 7/5: Histórias que inspiram */}
          <article className="grid grid-cols-1 items-center gap-8 rounded-[16px] border border-ink bg-surface p-6 sm:p-8 lg:grid-cols-12 lg:p-10">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
                Dimensão A · Literatura e histórias
              </p>
              <div className="mt-2 h-[2px] w-10 bg-gold" aria-hidden="true" />
              <h3
                id="dois-universos-heading"
                className="mt-4 font-editorial text-3xl leading-tight font-semibold text-ink sm:text-4xl"
              >
                Histórias que inspiram
              </h3>
              <p className="mt-3 max-w-[54ch] text-base leading-relaxed text-ink-soft">
                Livros autorais, projetos coletivos de coautoria e mentorias associadas
                a cada obra. A palavra escrita abre espaço para reflexão, coragem e
                novos repertórios de vida e trabalho.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/livros" className="btn-primary text-sm">
                  Explorar os livros
                </Link>
                <Link href="/coautoria" className="btn-secondary text-sm">
                  Proposta de coautoria
                </Link>
                <Link
                  href="/literatura"
                  className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-sm font-semibold text-gold-deep underline decoration-gold underline-offset-4 hover:text-ink"
                >
                  <span>Visão editorial</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="flex items-end justify-center gap-4 rounded-[12px] border border-border-subtle bg-canvas/80 px-5 py-7">
                <div className="relative aspect-[2/3] w-[124px] overflow-hidden rounded-[6px] border border-ink/20 shadow-[0_18px_32px_-16px_rgba(26,24,22,0.45)] sm:w-[144px]">
                  <Image
                    src="/images/da-dor-a-sua-maior-forca.jpg"
                    alt="Capa do livro Da Dor a Sua Maior Força"
                    fill
                    sizes="160px"
                    className="object-cover"
                  />
                </div>
                <div className="relative -mb-2 aspect-[2/3] w-[124px] overflow-hidden rounded-[6px] border border-ink/20 shadow-[0_18px_32px_-16px_rgba(26,24,22,0.45)] sm:w-[144px]">
                  <Image
                    src="/images/ela-infinito-movimento-volume-2.png"
                    alt="Capa do livro ELA — Infinito Movimento — Volume 2"
                    fill
                    sizes="160px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </article>

          {/* Universo B — 5/7 invertido: Conexões que geram oportunidades */}
          <article className="grid grid-cols-1 items-center gap-8 rounded-[16px] border border-ink bg-surface p-6 sm:p-8 lg:grid-cols-12 lg:p-10">
            <div className="order-2 lg:order-1 lg:col-span-5">
              <figure className="overflow-hidden rounded-[12px] border border-border-subtle bg-canvas">
                <div className="relative aspect-[4/3] w-full bg-sand">
                  <Image
                    src="/images/simone-rodrigues-encontro-publico.webp"
                    alt="Simone Rodrigues fala ao microfone para participantes de um encontro do movimento"
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="border-t border-border-subtle px-3.5 py-2 text-xs text-muted">
                  Simone Rodrigues em encontro do movimento.
                </figcaption>
              </figure>
            </div>

            <div className="order-1 lg:order-2 lg:col-span-7">
              <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
                Dimensão B · Movimento de impacto
              </p>
              <div className="mt-2 h-[2px] w-10 bg-gold" aria-hidden="true" />
              <h3 className="mt-4 font-editorial text-3xl leading-tight font-semibold text-ink sm:text-4xl">
                Conexões que geram oportunidades
              </h3>
              <p className="mt-3 max-w-[54ch] text-base leading-relaxed text-ink-soft">
                Encontros presenciais e online, educação cidadã, divulgação responsável
                de pequenos negócios, parcerias institucionais e ações sociais pensadas
                para mulheres, empreendedores, profissionais e estudantes.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/encontros" className="btn-primary text-sm">
                  Conhecer os encontros
                </Link>
                <Link href="/empreendedorismo" className="btn-secondary text-sm">
                  Empreendedorismo
                </Link>
                <Link
                  href="/acoes-sociais"
                  className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-sm font-semibold text-gold-deep underline decoration-gold underline-offset-4 hover:text-ink"
                >
                  <span>Ações sociais</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
