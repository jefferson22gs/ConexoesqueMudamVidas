import Image from "next/image";
import Link from "next/link";
import { BookCoverFrame } from "@/components/BookCoverFrame";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { JsonLd } from "@/components/JsonLd";
import { getSiteUrl } from "@/lib/env";
import { presentEventAction } from "@/lib/events/event-presenter";
import {
  getPublicBooks,
  getPublicEvents,
  getPublicSections,
  getPublicSiteSettings,
} from "@/lib/repositories/content-repository";

export default async function HomePage() {
  const [settings, sections, books, events] = await Promise.all([
    getPublicSiteSettings(),
    getPublicSections("home"),
    getPublicBooks(),
    getPublicEvents(),
  ]);

  const hero = sections.hero;
  const intro = sections.intro;
  const coauthorship = sections.coauthorship_banner;
  const siteUrl = getSiteUrl();

  const confirmedEvents = events.filter(
    (ev) => presentEventAction(ev).hasConfirmedSchedule
  );

  const heroTitle = hero?.title ?? "Histórias compartilhadas. Novas possibilidades.";
  const heroTitleLines = (() => {
    const sentences = heroTitle
      .split(/\.\s+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s, idx, arr) =>
        idx < arr.length - 1 || heroTitle.trim().endsWith(".")
          ? s.endsWith(".")
            ? s
            : `${s}.`
          : s
      );
    if (sentences.length === 2) {
      const firstSpace = sentences[0].indexOf(" ");
      if (firstSpace > 0) {
        return [
          sentences[0].slice(0, firstSpace),
          sentences[0].slice(firstSpace + 1),
          sentences[1],
        ];
      }
    }
    return sentences.length > 0 ? sentences : [heroTitle];
  })();

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Simone Rodrigues",
    url: `${siteUrl}/sobre`,
    affiliation: {
      "@type": "Organization",
      name: settings.brand_name,
      url: siteUrl,
    },
  };

  const featuredPaths = [
    {
      title: "Mentorias",
      subtitle: "Propostas ligadas a cada livro",
      href: "/mentorias",
      image: "/images/ambiente-mentorias.jpg",
      alt: "Canto acolhedor de leitura com poltrona bege, manta e xícara sobre livros",
    },
    {
      title: "Palestras",
      subtitle: "Leve essa conversa ao seu evento",
      href: "/palestras",
      image: "/images/ambiente-palestras.jpg",
      alt: "Microfone em pedestal sob luz dourada quente em auditório acolhedor",
    },
    {
      title: "Encontros",
      subtitle: "Para mulheres e casais",
      href: "/eventos",
      image: "/images/ambiente-encontros.jpg",
      alt: "Duas xícaras de cerâmica creme em bandeja com flores delicadas sob luz natural",
    },
  ];

  return (
    <>
      <JsonLd data={personJsonLd} />

      {/* 1. ABERTURA ASSIMÉTRICA — fiel ao mockup aprovado; texto + CTAs antes da imagem abaixo de xl (1280px) */}
      <section className="relative overflow-hidden bg-canvas xl:flex xl:min-h-[540px] xl:items-center">
        {/* Linha dourada fina única cruzando suavemente da área de texto para a curva da imagem */}
        <svg
          viewBox="0 0 1280 540"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden h-full w-full opacity-75 xl:block"
          preserveAspectRatio="none"
        >
          <path
            d="M465 540 C515 325, 650 130, 885 -10"
            stroke="#D6A441"
            strokeWidth="1.25"
          />
        </svg>

        <div className="safe-x relative z-10 mx-auto w-full max-w-[1260px] py-10 sm:py-12 md:py-14 xl:py-20">
          <div className="grid grid-cols-1 xl:grid-cols-12">
            <div className="xl:col-span-7 xl:pr-8">
              <p className="text-xs font-semibold tracking-[0.2em] text-ink uppercase">
                {hero?.eyebrow ?? settings.brand_signature}
              </p>
              <div className="mt-2.5 h-[2px] w-14 bg-gold" aria-hidden="true" />

              <h1 className="mt-6 font-editorial text-[clamp(2.2rem,1.4rem+4.6vw,4.35rem)] leading-[1.02] font-semibold tracking-[-0.015em] text-ink">
                {heroTitleLines.map((line, index) => (
                  <span key={index} className="block xl:whitespace-nowrap">
                    {line}
                  </span>
                ))}
              </h1>

              <p className="mt-5 max-w-[34ch] text-base leading-relaxed text-ink-soft sm:text-[1.08rem]">
                {hero?.subtitle ??
                  "Livros, mentorias e encontros para conectar histórias e pessoas."}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  href={hero?.cta_primary_href ?? "/projetos"}
                  className="btn-primary"
                >
                  {hero?.cta_primary_label ?? "Conheça os projetos"}
                </Link>
                <Link
                  href={hero?.cta_secondary_href ?? "/contato"}
                  className="btn-secondary"
                >
                  {hero?.cta_secondary_label ?? "Entre em contato"}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Imagem única responsiva: abaixo do texto em mobile/tablet (até 1279px); meia-tela em arco elíptico no xl+ */}
        <div className="safe-x mx-auto mb-10 w-full max-w-[1260px] xl:contents">
          <div className="relative w-full aspect-[4/3] md:aspect-[16/9] md:max-h-[460px] xl:absolute xl:inset-y-0 xl:right-0 xl:aspect-auto xl:max-h-none xl:w-1/2">
            <div
              aria-hidden="true"
              className="hero-arch-ring pointer-events-none absolute -inset-1.5 border-t-[1.5px] border-l-[1.5px] border-gold/85 xl:inset-y-0 xl:right-0 xl:-left-3"
            />
            <div className="hero-arch-mask relative h-full w-full overflow-hidden bg-sand">
              {hero?.image_url ? (
                <Image
                  src={hero.image_url}
                  alt={
                    hero.image_alt ??
                    "Caderno aberto sobre linho bege com caneta dourada sob luz natural"
                  }
                  fill
                  preload
                  fetchPriority="high"
                  sizes="(max-width: 1279px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col justify-end bg-surface p-8">
                  <p className="text-xs font-semibold tracking-[0.2em] text-ink uppercase">
                    {settings.brand_signature}
                  </p>
                  <p className="mt-2 font-editorial text-3xl text-ink">
                    {settings.brand_name}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. CONEXÕES QUE ABREM CAMINHOS — 3 cartões principais + faixa editorial complementar */}
      <section className="bg-surface py-16 lg:py-24">
        <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
          <EditorialSectionHeader title="Conexões que abrem caminhos" />

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredPaths.map((item) => (
              <article
                key={item.href}
                className="group flex flex-col overflow-hidden rounded-[12px] border border-ink bg-surface shadow-[0_4px_14px_-10px_rgba(26,24,22,0.16)] transition-shadow duration-200 hover:shadow-[0_12px_24px_-18px_rgba(26,24,22,0.28)]"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-border-subtle bg-sand">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="card-hover-zoom object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                  <div>
                    <h3 className="font-editorial text-[2.1rem] leading-tight font-semibold text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted sm:text-[0.95rem]">
                      {item.subtitle}
                    </p>
                  </div>
                  <div className="mt-5">
                    <Link
                      href={item.href}
                      className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-gold-deep transition-colors hover:text-ink"
                    >
                      <span>Saiba mais</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Caminhos complementares (Parcerias e Consultas) com composição distinta da grade acima */}
          <div className="mt-8 grid grid-cols-1 gap-4 rounded-[12px] border border-border-subtle bg-canvas/70 p-5 sm:grid-cols-2 sm:p-6">
            <div className="flex flex-col justify-between gap-3 border-b border-border-subtle pb-4 sm:border-r sm:border-b-0 sm:pr-6 sm:pb-0">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-gold-deep uppercase">
                  Parcerias
                </p>
                <h3 className="mt-1 font-editorial text-2xl font-semibold text-ink">
                  Projetos e colaborações institucionais
                </h3>
                <p className="mt-1.5 text-sm text-muted">
                  Espaço aberto para dialogar sobre iniciativas editoriais, eventos e
                  projetos em conjunto.
                </p>
              </div>
              <div>
                <Link
                  href="/parcerias"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-ink underline decoration-gold decoration-2 underline-offset-4 hover:text-gold-deep"
                >
                  Conhecer a proposta de parcerias
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 sm:pl-2">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-gold-deep uppercase">
                  Consultas
                </p>
                <h3 className="mt-1 font-editorial text-2xl font-semibold text-ink">
                  Informações sobre atendimentos e consultas
                </h3>
                <p className="mt-1.5 text-sm text-muted">
                  Registre seu contato para receber retorno sobre disponibilidade e
                  escopo desta frente.
                </p>
              </div>
              <div>
                <Link
                  href="/consultas"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-ink underline decoration-gold decoration-2 underline-offset-4 hover:text-gold-deep"
                >
                  Solicitar informações sobre consultas
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. LIVROS E SUAS MENTORIAS — 3 obras confirmadas + CTA por livro e por mentoria */}
      <section
        id="livros-e-mentorias"
        className="relative overflow-hidden border-y border-border-subtle/80 bg-canvas py-16 sm:py-20 lg:py-24"
      >
        <svg
          viewBox="0 0 1280 620"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
          preserveAspectRatio="none"
        >
          <path
            d="M-40 310 C60 120, 210 35, 360 -20"
            stroke="#D6A441"
            strokeWidth="1.2"
          />
          <path
            d="M960 640 C1120 550, 1220 430, 1310 290"
            stroke="#D6A441"
            strokeWidth="1.2"
          />
        </svg>

        <div className="relative mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
          <EditorialSectionHeader
            title="Livros e suas mentorias"
            subtitle="Conheça cada obra e a proposta de mentoria relacionada."
          />

          <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
            {books.map((book) => (
              <article
                key={book.id}
                className="flex flex-col items-center text-center"
              >
                <Link
                  href={`/livros/${book.slug}`}
                  className="block w-full transition-transform duration-200 hover:-translate-y-1"
                  aria-label={`Conhecer o livro ${book.title}`}
                >
                  <BookCoverFrame book={book} variant="stage" />
                </Link>

                <div className="mt-6 flex flex-1 flex-col items-center">
                  <h3 className="font-editorial text-[1.9rem] leading-tight font-semibold text-ink">
                    {book.title}
                  </h3>
                  <p className="mt-1.5 font-editorial text-lg italic text-muted">
                    {book.subtitle ?? book.author_credits}
                  </p>
                  {book.editorial_coordinator ? (
                    <p className="mt-1 text-xs text-muted">
                      {book.simone_role === "coautora"
                        ? `Coordenação/crédito: ${book.editorial_coordinator}`
                        : book.editorial_coordinator}
                    </p>
                  ) : null}
                </div>

                <div className="mt-5 flex w-full max-w-[270px] flex-col gap-2.5">
                  <Link href={`/livros/${book.slug}`} className="btn-primary w-full text-sm">
                    Conhecer o livro
                  </Link>
                  <Link
                    href={`/livros/${book.slug}#mentoria`}
                    className="btn-secondary w-full text-sm"
                  >
                    Interesse na mentoria
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/livros"
              className="inline-flex items-center gap-2 text-sm font-semibold text-gold-deep underline decoration-gold underline-offset-4 hover:text-ink"
            >
              Ver catálogo editorial completo
            </Link>
          </div>
        </div>
      </section>

      {/* 4. APRESENTAÇÃO BREVE — Com Simone Rodrigues (composição assimétrica sem cards repetidos) */}
      {intro ? (
        <section className="bg-surface py-16 lg:py-24">
          <div className="mx-auto grid max-w-[1260px] grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-5">
              <div className="rounded-[14px] border border-border-subtle bg-canvas p-7 sm:p-9">
                <p className="text-xs font-semibold tracking-[0.2em] text-ink uppercase">
                  {settings.brand_signature}
                </p>
                <div className="mt-2.5 h-[2px] w-12 bg-gold" aria-hidden="true" />
                <p className="mt-5 font-editorial text-3xl leading-[1.18] font-medium text-ink">
                  “{settings.tagline}”
                </p>
                <p className="mt-4 text-sm text-muted">
                  Escrita, mentoria e diálogo em um espaço em constante construção.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <EditorialSectionHeader
                align="left"
                eyebrow={intro.eyebrow ?? "Sobre o projeto"}
                title={intro.title}
                subtitle={intro.subtitle}
              />
              {intro.body ? (
                <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-ink-soft">
                  {intro.body}
                </p>
              ) : null}
              <div className="mt-7">
                <Link
                  href={intro.cta_primary_href ?? "/sobre"}
                  className="btn-secondary"
                >
                  {intro.cta_primary_label ?? "Conhecer sobre o projeto"}
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* 5. ENCONTROS E PALESTRAS — Agenda real apenas quando confirmada */}
      <section className="border-t border-border-subtle/80 bg-canvas/55 py-16 lg:py-24">
        <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-6">
              <EditorialSectionHeader
                align="left"
                eyebrow="Encontros e palestras"
                title="Conversas para mulheres, casais e eventos"
                subtitle="Encontros para mulheres e eventos para casais (com participação de casal convidado parceiro), além de palestras sob convite."
              />
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/eventos" className="btn-primary text-sm">
                  Conhecer os encontros
                </Link>
                <Link href="/palestras" className="btn-secondary text-sm">
                  Convidar para uma palestra
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              {confirmedEvents.length > 0 ? (
                <div className="space-y-4">
                  <p className="text-xs font-semibold tracking-[0.16em] text-gold-deep uppercase">
                    Próximos encontros confirmados
                  </p>
                  {confirmedEvents.slice(0, 3).map((ev) => {
                    const presented = presentEventAction(ev);
                    return (
                      <article
                        key={ev.id}
                        className="rounded-[12px] border border-ink bg-surface p-5"
                      >
                        <p className="text-xs font-semibold text-gold-deep uppercase">
                          {presented.formattedDateRange}
                        </p>
                        <h3 className="mt-1 font-editorial text-2xl font-semibold text-ink">
                          {ev.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-muted">
                          {ev.city ?? ev.venue ?? "Detalhes na página do evento"}
                        </p>
                        <div className="mt-4">
                          <Link
                            href={`/eventos/${ev.slug}`}
                            className="text-sm font-semibold text-ink underline decoration-gold underline-offset-4 hover:text-gold-deep"
                          >
                            Ver detalhes do encontro
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-[12px] border border-border-subtle bg-surface p-6 sm:p-7">
                  <p className="text-xs font-semibold tracking-[0.16em] text-gold-deep uppercase">
                    Agenda em preparação
                  </p>
                  <p className="mt-2 font-editorial text-2xl font-semibold text-ink">
                    Novas datas serão anunciadas assim que confirmadas
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Ainda não há agenda pública com data fechada neste momento. Você pode
                    registrar interesse para encontros de mulheres, eventos para casais
                    ou apresentar um convite de palestra.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 6. FAIXA PROJETOS DE COAUTORIA — fiel ao mockup aprovado com curva e caneta dourada */}
      <section className="relative overflow-hidden border-t border-gold/55 bg-sand/75 py-16 lg:py-20">
        {/* Curva dourada contínua e caneta-tinteiro ancorada exatamente na ponta do traço */}
        <svg
          viewBox="0 0 1280 220"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id="goldPenBody" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#B8862E" />
              <stop offset="48%" stopColor="#E8C46E" />
              <stop offset="100%" stopColor="#A87A22" />
            </linearGradient>
            <linearGradient id="goldPenHighlight" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFF4D1" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#A87A22" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <path
            d="M470 172 C590 172, 650 74, 756 96 C842 114, 898 150, 992 86"
            stroke="#D6A441"
            strokeWidth="1.6"
            opacity="0.88"
          />
          <circle cx="776" cy="99" r="3.6" fill="#D6A441" />

          {/* Caneta dourada em ~30° com a ponta pousada exatamente em (992, 86) */}
          <g className="hidden md:block" transform="translate(992, 86) rotate(-28)">
            <ellipse cx="96" cy="14" rx="90" ry="6" fill="#2D241F" fillOpacity="0.12" />
            <path
              d="M0 0 L30 -7 L30 7 Z"
              fill="url(#goldPenBody)"
              stroke="#805713"
              strokeWidth="0.8"
            />
            <line x1="2" y1="0" x2="22" y2="0" stroke="#5C3D0A" strokeWidth="0.9" />
            <circle cx="20" cy="0" r="1.4" fill="#5C3D0A" />
            <rect x="30" y="-7.5" width="7" height="15" rx="1.5" fill="#805713" />
            <rect x="37" y="-8" width="4" height="16" rx="1" fill="#F2D78C" />
            <rect
              x="41"
              y="-8.5"
              width="250"
              height="17"
              rx="4"
              fill="url(#goldPenBody)"
              stroke="#805713"
              strokeWidth="0.7"
            />
            <rect x="44" y="-6" width="244" height="3.2" rx="1.5" fill="url(#goldPenHighlight)" />
          </g>
        </svg>

        <div className="relative z-10 mx-auto flex max-w-[1260px] flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-end lg:px-8">
          <div className="max-w-[54ch]">
            <p className="text-xs font-semibold tracking-[0.2em] text-ink uppercase">
              {coauthorship?.eyebrow ?? "Projetos de coautoria"}
            </p>
            <div className="mt-2 h-[2px] w-10 bg-gold" aria-hidden="true" />
            <h2 className="mt-4 font-editorial text-3xl leading-[1.06] font-semibold text-ink sm:text-4xl lg:text-[2.95rem]">
              {coauthorship?.title ?? "Sua história também pode fazer parte."}
            </h2>
            <p className="mt-2.5 text-base text-ink-soft">
              {coauthorship?.subtitle ?? "Conheça a proposta de escrever em conjunto."}
            </p>
          </div>

          <div className="shrink-0 md:pt-14">
            <Link
              href={coauthorship?.cta_primary_href ?? "/coautoria"}
              className="btn-primary min-w-[210px]"
            >
              {coauthorship?.cta_primary_label ?? "Tenho interesse"}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
