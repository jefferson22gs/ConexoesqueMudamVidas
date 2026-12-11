export type PillarIconKey =
  | "balanca"
  | "conexao"
  | "vitrine"
  | "estrela"
  | "broto"
  | "maos";

interface PillarIconProps {
  iconKey: PillarIconKey | string;
  className?: string;
  size?: number;
}

/**
 * Ícones lineares discretos para os seis pilares do movimento Conexão que Muda Vidas.
 */
export function PillarIcon({
  iconKey,
  className = "text-gold-deep",
  size = 24,
}: PillarIconProps) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
    className,
  };

  switch (iconKey) {
    case "balanca":
      return (
        <svg {...common}>
          <path d="M12 3v17" />
          <path d="M7 20h10" />
          <path d="M5 7h14" />
          <path d="M6.5 7L4 13h5L6.5 7Z" />
          <path d="M17.5 7L15 13h5l-2.5-6Z" />
          <path d="M4 13a2.5 2.5 0 0 0 5 0" />
          <path d="M15 13a2.5 2.5 0 0 0 5 0" />
        </svg>
      );
    case "conexao":
      return (
        <svg {...common}>
          <circle cx="9.2" cy="12.3" r="4.8" />
          <circle cx="14.8" cy="11.7" r="4.8" />
        </svg>
      );
    case "vitrine":
      return (
        <svg {...common}>
          <path d="M3.5 9.5h17l-1.4-4.5H4.9L3.5 9.5Z" />
          <path d="M5 9.5v9.5h14V9.5" />
          <path d="M9.5 19v-5.5h5V19" />
          <path d="M3.5 9.5a2.8 2.8 0 0 0 5.6 0 2.9 2.9 0 0 0 5.8 0 2.8 2.8 0 0 0 5.6 0" />
        </svg>
      );
    case "estrela":
      return (
        <svg {...common}>
          <path d="M12 3.5l2.3 5.2 5.7.6-4.3 3.7 1.3 5.5L12 15.6l-5 2.9 1.3-5.5L4 9.3l5.7-.6L12 3.5Z" />
        </svg>
      );
    case "broto":
      return (
        <svg {...common}>
          <path d="M12 20V10" />
          <path d="M12 13c-4.2 0-6.5-2.6-6.5-6.5 3.9 0 6.5 2.3 6.5 6.5Z" />
          <path d="M12 10.5c0-3.8 2.4-6 6-6 0 3.6-2.2 6-6 6Z" />
          <path d="M7.5 20h9" />
        </svg>
      );
    case "maos":
      return (
        <svg {...common}>
          <path d="M4 13.5l3.2-3.2a2.2 2.2 0 0 1 3.1 0l1.7 1.7" />
          <path d="M20 13.5l-3.2-3.2a2.2 2.2 0 0 0-3.1 0L12 12" />
          <path d="M8.5 15.5l2.1 2.1a2 2 0 0 0 2.8 0l2.1-2.1" />
          <path d="M12 5.2c1.2-1.4 3.4-1.2 4.2.3.7 1.3.2 2.8-1 3.8L12 12 8.8 9.3c-1.2-1-1.7-2.5-1-3.8.8-1.5 3-1.7 4.2-.3Z" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="7" />
          <circle cx="12" cy="12" r="2.2" />
        </svg>
      );
  }
}
