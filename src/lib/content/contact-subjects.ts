import type { InquiryCategory } from "../types/domain.ts";

const SUBJECT_TO_CATEGORY: Record<string, InquiryCategory> = {
  participar: "participacao",
  participacao: "participacao",
  parceria: "parceria",
  parcerias: "parceria",
  iniciativa: "iniciativa",
  palestra: "palestra",
  palestras: "palestra",
  coautoria: "coautoria",
  voluntariado: "voluntariado",
  empreendedorismo: "empreendedorismo",
  encontro: "encontro",
  encontros: "encontro",
  mentoria: "mentoria_geral",
  mentoria_geral: "mentoria_geral",
  livro: "livro",
  geral: "geral",
};

/**
 * Converte o parâmetro de query `?assunto=` em uma categoria válida de contato.
 * Valores desconhecidos ou inválidos sempre caem no fallback seguro `"geral"`.
 */
export function resolveContactCategory(assunto?: string | null): InquiryCategory {
  if (!assunto) return "geral";
  const normalized = assunto.trim().toLowerCase();
  return SUBJECT_TO_CATEGORY[normalized] ?? "geral";
}
