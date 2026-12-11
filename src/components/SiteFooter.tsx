import Link from "next/link";
import { buildWhatsAppUrl, sanitizeHttpsOnlyUrl } from "@/lib/security/urls";
import type { SiteSettingsRecord } from "@/lib/types/domain";
import { BrandMark } from "./BrandMark";
import { FOOTER_NAV_COLUMNS } from "./nav-items";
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
      <div className="safe-x mx-auto max-w-[1260px] py-8">
        <div className="flex flex-col items-start justify-between gap-5 border-b border-border-subtle pb-7 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-5 md:flex-nowrap">
            <BrandMark brandName={settings.brand_name} compact />
            <span
              className="hidden h-9 w-[1.5px] shrink-0 bg-gold md:inline-block"
              aria-hidden="true"
            />
            <p className="max-w-[38ch] text-sm font-medium text-ink sm:text-base">
              {settings.tagline}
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
            <Link
              href="/contato?assunto=participar"
              className="btn-primary text-sm"
            >
              Faça parte
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 pt-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-deep uppercase">
              Idealização: Simone Rodrigues
            </p>
            <p className="mt-2 max-w-[40ch] text-sm leading-relaxed text-muted">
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
              <ul className="mt-4 flex flex-wrap gap-2.5" aria-label="Redes sociais">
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
            className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8"
          >
            {FOOTER_NAV_COLUMNS.map((col) => (
              <div key={col.heading}>
                <p className="text-xs font-semibold tracking-[0.16em] text-gold-deep uppercase">
                  {col.heading}
                </p>
                <ul className="mt-3 flex flex-col gap-1.5">
                  {col.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="inline-block py-1 text-sm text-ink/85 transition-colors hover:text-gold-deep hover:underline underline-offset-4"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-border-subtle/80 pt-5 text-xs text-muted sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {settings.brand_name} · Idealização: Simone Rodrigues.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/privacidade"
              className="text-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
            >
              Política de Privacidade
            </Link>
            <Link
              href="/admin"
              className="text-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
            >
              Área administrativa
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
