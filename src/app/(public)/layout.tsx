import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import {
  getPublicPillars,
  getPublicSiteSettings,
} from "@/lib/repositories/content-repository";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, pillars] = await Promise.all([
    getPublicSiteSettings(),
    getPublicPillars(),
  ]);

  const pillarNavItems = pillars.map((p) => ({
    slug: p.slug,
    title: p.title,
  }));

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <SiteHeader brandName={settings.brand_name} pillars={pillarNavItems} />
      <main id="conteudo-principal" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}
