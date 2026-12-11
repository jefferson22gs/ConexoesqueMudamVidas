import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env";
import {
  getPublicBooks,
  getPublicEvents,
  getPublicMentorships,
  getPublicPillars,
  getPublicProjects,
} from "@/lib/repositories/content-repository";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const [pillars, books, mentorships, events, projects] = await Promise.all([
    getPublicPillars(),
    getPublicBooks(),
    getPublicMentorships(),
    getPublicEvents(),
    getPublicProjects(),
  ]);

  const staticRoutes = [
    "",
    "/sobre",
    "/pilares",
    "/literatura",
    "/livros",
    "/mentorias",
    "/encontros",
    "/palestras",
    "/empreendedorismo",
    "/acoes-sociais",
    "/coautoria",
    "/projetos",
    "/parcerias",
    "/contato",
    "/privacidade",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${siteUrl}${route || "/"}`,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));

  // Apenas conteúdos publicados e não arquivados entram no sitemap
  for (const pillar of pillars) {
    if (pillar.is_published && !pillar.is_archived) {
      entries.push({
        url: `${siteUrl}/pilares/${pillar.slug}`,
        lastModified: pillar.updated_at,
        changeFrequency: "monthly",
        priority: 0.85,
      });
    }
  }

  for (const book of books) {
    if (book.is_published && !book.is_archived) {
      entries.push({
        url: `${siteUrl}/livros/${book.slug}`,
        lastModified: book.updated_at,
        changeFrequency: "monthly",
        priority: 0.9,
      });
    }
  }

  for (const mentorship of mentorships) {
    if (mentorship.is_published && !mentorship.is_archived) {
      entries.push({
        url: `${siteUrl}/mentorias/${mentorship.slug}`,
        lastModified: mentorship.updated_at,
        changeFrequency: "monthly",
        priority: 0.8,
      });
    }
  }

  for (const event of events) {
    if (event.is_published && !event.is_archived) {
      entries.push({
        url: `${siteUrl}/eventos/${event.slug}`,
        lastModified: event.updated_at,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  }

  for (const project of projects) {
    if (project.is_published && !project.is_archived) {
      entries.push({
        url: `${siteUrl}/projetos/${project.slug}`,
        lastModified: project.updated_at,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  }

  return entries;
}
