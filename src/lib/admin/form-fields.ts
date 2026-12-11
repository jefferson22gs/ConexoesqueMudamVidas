export const CONTENT_SECTION_OPTIONAL_FIELDS = [
  "eyebrow",
  "subtitle",
  "body",
  "cta_primary_label",
  "cta_primary_href",
  "cta_secondary_label",
  "cta_secondary_href",
  "image_url",
  "image_alt",
  "sort_order",
] as const;

/**
 * Remove do payload de atualização os campos opcionais que não foram enviados
 * pelo formulário HTML (`!submitted.has(key)`), evitando sobrescrever com `null`
 * ou valor padrão colunas existentes no banco quando um formulário edita apenas
 * um subconjunto dos campos da seção.
 */
export function omitUnsubmittedFields<T extends Record<string, unknown>>(
  payload: T,
  submitted: { has(name: string): boolean },
  keys: readonly string[]
): Partial<T> {
  const out: Record<string, unknown> = { ...payload };
  for (const key of keys) {
    if (!submitted.has(key)) {
      delete out[key];
    }
  }
  return out as Partial<T>;
}
