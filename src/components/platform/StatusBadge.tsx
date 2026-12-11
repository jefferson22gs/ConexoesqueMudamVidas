export type BadgeStatus =
  | "ideia"
  | "planejamento"
  | "aberto"
  | "em_andamento"
  | "concluido"
  | "arquivado"
  | "proposto"
  | "disponivel"
  | "apresentacao_editorial"
  | "em_preparacao"
  | "em_planejamento"
  | "captando_interesse"
  | "ativo";

const STATUS_LABELS: Record<BadgeStatus, string> = {
  ideia: "Ideia",
  planejamento: "Em planejamento",
  em_planejamento: "Em planejamento",
  aberto: "Aberto à participação",
  captando_interesse: "Aberto à participação",
  em_andamento: "Em andamento",
  ativo: "Em andamento",
  concluido: "Concluído",
  arquivado: "Arquivado",
  proposto: "Proposta editorial",
  disponivel: "Disponível",
  apresentacao_editorial: "Apresentação editorial",
  em_preparacao: "Em preparação",
};

interface StatusBadgeProps {
  status: string;
  label?: string;
  className?: string;
}

/**
 * Selo discreto para estados editoriais, frentes e projetos da plataforma.
 */
export function StatusBadge({
  status,
  label,
  className = "",
}: StatusBadgeProps) {
  const resolvedLabel =
    label ??
    STATUS_LABELS[status as BadgeStatus] ??
    status.replace(/_/g, " ");

  const isPositive =
    status === "disponivel" ||
    status === "aberto" ||
    status === "em_andamento" ||
    status === "ativo";

  const toneClasses = isPositive
    ? "border-gold bg-surface text-gold-deep"
    : "border-gold/70 bg-sand/65 text-gold-deep";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[0.72rem] font-semibold tracking-[0.06em] uppercase ${toneClasses} ${className}`.trim()}
    >
      {resolvedLabel}
    </span>
  );
}
