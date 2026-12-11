import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import manifest from "../src/app/manifest.ts";
import { getSiteUrl } from "../src/lib/env.ts";
import { presentEventAction } from "../src/lib/events/event-presenter.ts";
import {
  isPathAllowedInSwCache,
  shouldCacheResponse,
} from "../src/lib/pwa/sw-policy.ts";
import type { EventRecord } from "../src/lib/types/domain.ts";

const BASE_EVENT: EventRecord = {
  id: "ev-1",
  slug: "encontro-casais",
  title: "Encontro para Casais",
  description: "Encontro com casal convidado parceiro.",
  audience_type: "casais",
  organizer: "Conexão que Muda Vidas",
  guests: "Casal convidado",
  delivery_format: null,
  venue: null,
  city: null,
  starts_at: null,
  ends_at: null,
  timezone: "America/Sao_Paulo",
  image_url: null,
  image_alt: null,
  media_asset_id: null,
  event_status: "planejamento",
  participation_mode: "interesse",
  external_registration_url: null,
  is_published: true,
  is_archived: false,
  sort_order: 1,
  created_at: "2026-12-10T12:00:00.000Z",
  updated_at: "2026-12-10T12:00:00.000Z",
};

test("Eventos sem data confirmada não geram agenda falsa e usam 'Tenho interesse'", () => {
  const presented = presentEventAction(BASE_EVENT, new Date("2026-12-10T18:00:00Z"));
  assert.equal(presented.hasConfirmedSchedule, false);
  assert.equal(presented.formattedDateRange, null);
  assert.equal(presented.kind, "interest");
  assert.equal(presented.label, "Tenho interesse");
});

test("Eventos com inscrição externa válida exibem 'Inscrever-se' e eventos encerrados não convidam para data passada", () => {
  const futureEvent: EventRecord = {
    ...BASE_EVENT,
    event_status: "confirmado",
    starts_at: "2027-05-20T22:00:00Z",
    ends_at: "2027-05-21T00:00:00Z",
    participation_mode: "inscricao_externa",
    external_registration_url: "https://eventos.exemplo.org/inscricao",
  };
  const active = presentEventAction(futureEvent, new Date("2026-12-10T18:00:00Z"));
  assert.equal(active.kind, "external_registration");
  assert.equal(active.label, "Inscrever-se");
  assert.equal(active.hasConfirmedSchedule, true);

  const pastEvent: EventRecord = {
    ...futureEvent,
    starts_at: "2026-01-10T18:00:00Z",
    ends_at: "2026-01-10T21:00:00Z",
  };
  const ended = presentEventAction(pastEvent, new Date("2026-12-10T18:00:00Z"));
  assert.equal(ended.kind, "closed");
  assert.equal(ended.href, null);
  assert.equal(ended.label, "Evento encerrado");
});

test("Service Worker da PWA nunca armazena /admin, /api, /auth, prévias, mutações ou respostas privadas", () => {
  assert.equal(isPathAllowedInSwCache("/admin"), false);
  assert.equal(isPathAllowedInSwCache("/admin/contatos"), false);
  assert.equal(isPathAllowedInSwCache("/api/inquiries"), false);
  assert.equal(isPathAllowedInSwCache("/auth/callback"), false);
  assert.equal(isPathAllowedInSwCache("/livros/teste", "?preview=1"), false);
  assert.equal(isPathAllowedInSwCache("/livros/da-dor-a-sua-maior-forca"), true);

  assert.equal(
    shouldCacheResponse({
      method: "POST",
      pathname: "/contato",
      status: 200,
    }),
    false
  );
  assert.equal(
    shouldCacheResponse({
      method: "GET",
      pathname: "/admin/livros",
      status: 200,
    }),
    false
  );
  assert.equal(
    shouldCacheResponse({
      method: "GET",
      pathname: "/livros",
      status: 200,
      cacheControlHeader: "no-store",
    }),
    false
  );
  assert.equal(
    shouldCacheResponse({
      method: "GET",
      pathname: "/livros",
      status: 200,
      hasSetCookieHeader: true,
    }),
    false
  );
  assert.equal(
    shouldCacheResponse({
      method: "GET",
      pathname: "/livros",
      status: 200,
      cacheControlHeader: "public, max-age=3600",
    }),
    true
  );
});

test("public/sw.js v3 preserva exclusões de segurança e só chama skipWaiting via mensagem SKIP_WAITING", () => {
  const swPath = path.join(process.cwd(), "public", "sw.js");
  const swSource = fs.readFileSync(swPath, "utf8");

  assert.match(swSource, /const VERSION = "v3"/);
  assert.ok(swSource.includes('"/admin"'));
  assert.ok(swSource.includes('"/api"'));
  assert.ok(swSource.includes('"/auth"'));
  assert.ok(swSource.includes("SKIP_WAITING"));

  // Garante que o evento install não executa skipWaiting() automaticamente
  const installMatch = swSource.match(
    /self\.addEventListener\(\s*["']install["'][\s\S]*?\n\}\);/
  );
  assert.ok(installMatch, "Listener de install deve existir em public/sw.js");
  assert.equal(
    installMatch[0].includes("skipWaiting"),
    false,
    "install não deve chamar skipWaiting() automaticamente"
  );
});

test("Manifest PWA completo declara ícones any/maskable, screenshots, shortcuts e todos os arquivos existem em public/", () => {
  const data = manifest();
  assert.equal(data.id, "/");
  assert.equal(data.display, "standalone");
  assert.ok(data.start_url?.startsWith("/"));

  const icons = data.icons ?? [];
  assert.ok(
    icons.some((icon) => icon.sizes === "192x192" && icon.purpose === "any"),
    "Deve declarar ícone 192x192 purpose any"
  );
  assert.ok(
    icons.some((icon) => icon.sizes === "512x512" && icon.purpose === "any"),
    "Deve declarar ícone 512x512 purpose any"
  );
  assert.ok(
    icons.some((icon) => icon.purpose === "maskable"),
    "Deve declarar ao menos um ícone maskable"
  );

  const screenshots = data.screenshots ?? [];
  assert.ok(
    screenshots.some((shot) => shot.form_factor === "wide"),
    "Deve declarar screenshot wide"
  );
  assert.ok(
    screenshots.some((shot) => shot.form_factor === "narrow"),
    "Deve declarar screenshot narrow"
  );

  const shortcuts = data.shortcuts ?? [];
  assert.ok(shortcuts.length >= 4, "Deve declarar atalhos rápidos do app");
  const shortcutUrls = shortcuts.map((s) => s.url);
  assert.ok(shortcutUrls.includes("/pilares"), "Shortcut /pilares esperado");
  assert.ok(shortcutUrls.includes("/livros"), "Shortcut /livros esperado");
  assert.ok(shortcutUrls.includes("/encontros"), "Shortcut /encontros esperado");
  assert.ok(
    shortcutUrls.includes("/contato?assunto=participar"),
    "Shortcut /contato?assunto=participar esperado"
  );
  assert.equal(shortcutUrls.includes("/eventos"), false);
  assert.equal(shortcutUrls.includes("/consultas"), false);

  const publicDir = path.join(process.cwd(), "public");
  for (const asset of [
    ...icons,
    ...screenshots,
    ...shortcuts.flatMap((s) => s.icons ?? []),
  ]) {
    const filePath = path.join(publicDir, asset.src.replace(/^\//, ""));
    assert.ok(
      fs.existsSync(filePath),
      `Arquivo declarado no manifest não encontrado em public/: ${asset.src}`
    );
  }
});

test("getSiteUrl usa VERCEL_PROJECT_PRODUCTION_URL como fallback antes de localhost", () => {
  const prevSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const prevVercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  try {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    process.env.VERCEL_PROJECT_PRODUCTION_URL = "conexoesque-mudam-vidas.vercel.app";
    assert.equal(getSiteUrl(), "https://conexoesque-mudam-vidas.vercel.app");

    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    assert.equal(getSiteUrl(), "http://localhost:3000");
  } finally {
    if (prevSiteUrl !== undefined) process.env.NEXT_PUBLIC_SITE_URL = prevSiteUrl;
    else delete process.env.NEXT_PUBLIC_SITE_URL;
    if (prevVercelProd !== undefined)
      process.env.VERCEL_PROJECT_PRODUCTION_URL = prevVercelProd;
    else delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
  }
});
