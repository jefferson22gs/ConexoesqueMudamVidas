import assert from "node:assert/strict";
import test from "node:test";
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
  organizer: "Conexões que Mudam Vidas",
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
