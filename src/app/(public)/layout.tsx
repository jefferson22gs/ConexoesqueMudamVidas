import { DEFAULT_PILLAR_NAV_ITEMS } from "@/components/nav-items";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getPublicSiteSettings } from "@/lib/repositories/content-repository";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getPublicSiteSettings();

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <SiteHeader brandName={settings.brand_name} pillars={DEFAULT_PILLAR_NAV_ITEMS} />
      <main id="conteudo-principal" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}
