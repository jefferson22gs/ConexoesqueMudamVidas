import Link from "next/link";
import { buildWhatsAppUrl, sanitizeHttpsOnlyUrl } from "@/lib/security/urls";
import type { SiteSettingsRecord } from "@/lib/types/domain";
import { BrandMark } from "./BrandMark";
import { PRIMARY_NAV_ITEMS } from "./nav-items";
import { InstallAppButton } from "./pwa/InstallAppButton";

interface SiteFooterProps {
  settings: SiteSettingsRecord;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const whatsappHref = buildWhatsAppUrl(
    settings.whatsapp_number,
    settings.whatsapp_default_message
  );
  const socialLinks = [
    { label: "Instagram", href: sanitizeHttpsOnlyUrl(settings.instagram_url) },
    { label: "YouTube", href: sanitizeHttpsOnlyUrl(settings.youtube_url) },
    { label: "LinkedIn", href: sanitizeHttpsOnlyUrl(settings.linkedin_url) },
  ].filter((item): item is { label: string; href: string } => Boolean(item.href));

  return (
    <footer className="safe-footer border-t border-gold/55 bg-surface text-ink">
      {/* Faixa superior fiel ao mockup aprovado — clara, elegante e direta */}
      <div className="safe-x mx-auto max-w-[1260px] py-7">
        <div className="flex flex-col items-start justify-between gap-5 border-b border-border-subtle pb-7 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-5 md:flex-nowrap">
            <BrandMark brandName={settings.brand_name} compact />
            <span
              className="hidden h-9 w-[1.5px] shrink-0 bg-gold md:inline-block"
              aria-hidden="true"
            />
            <p className="text-base font-medium text-ink md:whitespace-nowrap">
              Vamos criar novas conexões?
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold text-sm"
              >
                Conversar no WhatsApp
              </a>
            ) : null}
            <InstallAppButton />
            <Link href="/contato" className="btn-secondary text-sm">
              Entre em contato
            </Link>
          </div>
        </div>

        {/* Navegação complementar e informações institucionais */}
        <div className="grid grid-cols-1 gap-8 pt-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
              {settings.brand_signature}
            </p>
            <p className="mt-2 max-w-[46ch] text-sm leading-relaxed text-muted">
              {settings.tagline}
            </p>
            {settings.contact_email ? (
              <p className="mt-3 text-sm text-ink">
                E-mail:{" "}
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="font-medium text-gold-deep underline underline-offset-4 hover:text-ink"
                >
                  {settings.contact_email}
                </a>
              </p>
            ) : null}
            {socialLinks.length > 0 ? (
              <ul className="mt-4 flex flex-wrap gap-3" aria-label="Redes sociais">
                {socialLinks.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] items-center rounded-lg border border-border-subtle bg-canvas px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-sand"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <nav
            aria-label="Links do rodapé"
            className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3 md:col-span-7"
          >
            {PRIMARY_NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="py-1.5 text-sm text-ink/85 transition-colors hover:text-gold-deep hover:underline underline-offset-4"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/projetos"
              className="py-1.5 text-sm text-ink/85 transition-colors hover:text-gold-deep hover:underline underline-offset-4"
            >
              Projetos
            </Link>
            <Link
              href="/contato"
              className="py-1.5 text-sm text-ink/85 transition-colors hover:text-gold-deep hover:underline underline-offset-4"
            >
              Contato
            </Link>
            <Link
              href="/privacidade"
              className="py-1.5 text-sm text-ink/85 transition-colors hover:text-gold-deep hover:underline underline-offset-4"
            >
              Política de Privacidade
            </Link>
          </nav>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-border-subtle/80 pt-5 text-xs text-muted sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {settings.brand_name} · {settings.brand_signature}.
          </p>
          <Link
            href="/admin"
            className="text-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
          >
            Área administrativa
          </Link>
        </div>
      </div>
    </footer>
  );
}
