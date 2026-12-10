import Image from "next/image";
import type { BookRecord } from "@/lib/types/domain";

interface BookCoverFrameProps {
  book: Pick<
    BookRecord,
    "title" | "subtitle" | "author_credits" | "editorial_coordinator" | "cover_image_url" | "cover_alt"
  >;
  variant?: "stage" | "frontal";
  preload?: boolean;
  sizes?: string;
}

/**
 * Apresenta a capa oficial preservando título, autoria e proporções originais sem recorte.
 * Quando a obra ainda não possui arquivo isolado de capa (ex.: Inquebráveis), exibe
 * composição tipográfica editorial sóbria inspirada em linhas douradas kintsugi,
 * sem inventar arte ou recriar a capa artificialmente.
 */
export function BookCoverFrame({
  book,
  variant = "stage",
  preload = false,
  sizes = "(max-width: 768px) 75vw, 260px",
}: BookCoverFrameProps) {
  const wrapperClass =
    variant === "stage"
      ? "book-stage mx-auto w-full max-w-[238px] lg:max-w-[260px]"
      : "mx-auto w-full max-w-[300px] rounded-[10px] border border-ink/20 bg-surface p-2 shadow-sm";

  if (book.cover_image_url) {
    return (
      <div className={wrapperClass}>
        <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[6px] bg-sand/60">
          <Image
            src={book.cover_image_url}
            alt={book.cover_alt}
            fill
            sizes={sizes}
            className="object-contain bg-surface/40"
            preload={preload}
            fetchPriority={preload ? "high" : undefined}
          />
        </div>
      </div>
    );
  }

  // Composição editorial honesta para obras com capa oficial em confirmação (sem fabricar arte falsa)
  return (
    <div className={wrapperClass}>
      <div
        role="img"
        aria-label={book.cover_alt}
        className="relative flex aspect-[2/3] w-full flex-col justify-between overflow-hidden rounded-[6px] border border-ink bg-surface p-5 text-left"
      >
        {/* Traço dourado sutil aludindo a linhas de conexão/kintsugi sem simular capa fotográfica */}
        <svg
          viewBox="0 0 220 330"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
        >
          <path
            d="M-10 245 C52 210, 95 258, 138 228 C176 202, 200 226, 232 204"
            stroke="#D6A441"
            strokeWidth="1.4"
          />
          <path
            d="M118 232 C126 266, 140 294, 152 332"
            stroke="#D6A441"
            strokeWidth="1.1"
          />
          <circle cx="118" cy="232" r="2.6" fill="#D6A441" />
        </svg>

        <div className="relative z-10 border-b border-gold/60 pb-3">
          <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-gold-deep uppercase">
            Apresentação editorial
          </p>
          {book.editorial_coordinator ? (
            <p className="mt-1.5 text-xs font-medium text-muted">
              {book.editorial_coordinator}
            </p>
          ) : null}
        </div>

        <div className="relative z-10 my-auto py-4">
          <p className="font-editorial text-[1.95rem] leading-[1.06] font-semibold text-ink">
            {book.title}
          </p>
          {book.subtitle ? (
            <p className="mt-2 font-editorial text-base italic text-muted">
              {book.subtitle}
            </p>
          ) : null}
        </div>

        <div className="relative z-10 border-t border-border-subtle pt-3">
          <p className="text-[0.72rem] leading-snug text-muted">
            Capa oficial em confirmação editorial.
          </p>
        </div>
      </div>
    </div>
  );
}
