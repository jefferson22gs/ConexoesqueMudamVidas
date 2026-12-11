import type { Metadata } from "next";
import { HomeAgendaPartnersAndCta } from "@/components/home/HomeAgendaPartnersAndCta";
import { HomeBooksAndMentorships } from "@/components/home/HomeBooksAndMentorships";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeManifesto } from "@/components/home/HomeManifesto";
import { HomePillarsGrid } from "@/components/home/HomePillarsGrid";
import { HomeProgramsAndOpportunities } from "@/components/home/HomeProgramsAndOpportunities";
import { HomeTwoUniverses } from "@/components/home/HomeTwoUniverses";
import { JsonLd } from "@/components/JsonLd";
import { getSiteUrl } from "@/lib/env";
import {
  getPublicBooks,
  getPublicEvents,
  getPublicPillars,
  getPublicProgramAreas,
  getPublicSections,
  getPublicSiteSettings,
  getPublicSocialActions,
} from "@/lib/repositories/content-repository";
import { canonicalFor } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: canonicalFor("/"),
};

export default async function HomePage() {
  const [
    settings,
    sections,
    pillars,
    programAreas,
    books,
    events,
    socialActions,
  ] = await Promise.all([
    getPublicSiteSettings(),
    getPublicSections("home"),
    getPublicPillars(),
    getPublicProgramAreas(),
    getPublicBooks(),
    getPublicEvents(),
    getPublicSocialActions(),
  ]);

  const siteUrl = getSiteUrl();
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Simone Rodrigues",
    url: `${siteUrl}/sobre`,
  };

  return (
    <>
      <JsonLd data={personJsonLd} />
      <HomeHero hero={sections.hero} settings={settings} />
      <HomeManifesto manifesto={sections.manifesto} settings={settings} />
      <HomeTwoUniverses />
      <HomePillarsGrid pillars={pillars} />
      <HomeBooksAndMentorships books={books} />
      <HomeProgramsAndOpportunities programAreas={programAreas} />
      <HomeAgendaPartnersAndCta
        events={events}
        socialActions={socialActions}
        finalCta={sections.final_cta}
      />
    </>
  );
}
