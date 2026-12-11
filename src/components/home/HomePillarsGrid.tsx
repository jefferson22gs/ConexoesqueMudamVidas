import Link from "next/link";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { PillarIcon } from "@/components/platform/PillarIcon";
import type { PillarRecord } from "@/lib/types/domain";

interface HomePillarsGridProps {
  pillars: PillarRecord[];
}

export function HomePillarsGrid({ pillars }: HomePillarsGridProps) {
  return (
    <section
      aria-labelledby="seis-pilares-heading"
      className="border-t border-border-subtle/80 bg-surface py-16 lg:py-24"
    >
      <div className="safe-x mx-auto max-w-[1260px]">
        <EditorialSectionHeader
          eyebrow="Seis pilares"
          title="Os fundamentos do movimento"
          subtitle="Seis frentes temáticas que sustentam o desenvolvimento humano, o aprendizado e o impacto comunitário."
        />

        <div
          id="seis-pilares-heading"
          className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {pillars.map((pillar) => (
            <article
              key={pillar.id}
              className="group flex flex-col justify-between rounded-[14px] border border-ink/85 bg-canvas/55 p-6 transition-colors hover:bg-surface"
            >
              <div>
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-gold/70 bg-surface text-gold-deep">
                  <PillarIcon iconKey={pillar.icon_key} size={22} />
                </div>
                <h3 className="mt-4 font-editorial text-[1.75rem] leading-tight font-semibold text-ink">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {pillar.short_description}
                </p>
              </div>

              <div className="mt-5 pt-2">
                <Link
                  href={`/pilares/${pillar.slug}`}
                  className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-gold-deep transition-colors hover:text-ink"
                >
                  <span>Explorar pilar</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link href="/pilares" className="btn-secondary text-sm">
            Ver todos os seis pilares
          </Link>
        </div>
      </div>
    </section>
  );
}
