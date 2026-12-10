import Link from "next/link";

interface BrandMarkProps {
  brandName: string;
  href?: string;
  compact?: boolean;
}

export function BrandMark({
  brandName,
  href = "/",
  compact = false,
}: BrandMarkProps) {
  const parts = brandName.split(/\s+/);
  const firstWord = parts[0] ?? brandName;
  const rest = parts.slice(1).join(" ");

  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-2.5 rounded-lg py-1 focus-visible:outline-2"
      aria-label={`${brandName} — Página inicial`}
    >
      <svg
        width={compact ? 38 : 44}
        height={compact ? 26 : 30}
        viewBox="0 0 64 42"
        fill="none"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-200 group-hover:scale-[1.03]"
      >
        <ellipse
          cx="22"
          cy="22"
          rx="14"
          ry="13"
          stroke="#D6A441"
          strokeWidth="2.4"
        />
        <ellipse
          cx="40"
          cy="20"
          rx="15"
          ry="13"
          stroke="#D6A441"
          strokeWidth="1.9"
          strokeOpacity="0.88"
        />
        <path
          d="M27.5 11.2C31.5 13.8 34.4 17.8 35.3 22.8"
          stroke="#805713"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="font-editorial text-[1.45rem] font-semibold tracking-[-0.01em] text-ink sm:text-[1.6rem]">
          {firstWord}
        </span>
        {rest ? (
          <span className="font-editorial -mt-0.5 text-[1.05rem] font-medium tracking-[-0.01em] text-ink/90 sm:text-[1.15rem]">
            {rest}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
