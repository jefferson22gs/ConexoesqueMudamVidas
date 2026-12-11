import type { Metadata } from "next";

/**
 * Emite `alternates.canonical` somente quando um domínio real estiver
 * configurado em `NEXT_PUBLIC_SITE_URL`, evitando canonical apontando para localhost
 * ou URL temporária antes do domínio definitivo.
 */
export function canonicalFor(path: string): Metadata["alternates"] {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!siteUrl) return undefined;
  return { canonical: path };
}
