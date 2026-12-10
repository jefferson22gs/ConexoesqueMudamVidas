import assert from "node:assert/strict";
import test from "node:test";
import { APPROVED_BOOKS } from "../src/lib/content/approved-seed.ts";
import {
  buildExternalBookUrl,
  buildWhatsAppUrl,
  escapeCsvCell,
  sanitizeExternalUrl,
  sanitizeTrackingValue,
  signPreviewToken,
  verifyPreviewToken,
} from "../src/lib/security/urls.ts";

test("Livros confirmados: Da Dor aponta para Amazon e ELA preserva parceiro=11972 mesmo com UTMs", () => {
  const daDor = APPROVED_BOOKS.find((b) => b.slug === "da-dor-a-sua-maior-forca");
  const ela = APPROVED_BOOKS.find((b) => b.slug === "ela-infinito-movimento-volume-2");
  const inquebraveis = APPROVED_BOOKS.find((b) => b.slug === "inquebraveis");

  assert.ok(daDor && ela && inquebraveis);

  const amazonUrl = buildExternalBookUrl(daDor.purchase_url, daDor.required_query_params);
  assert.ok(amazonUrl?.startsWith("https://www.amazon.com.br/dp/B0FK2YPK3Y"));

  const literareWithUtm = buildExternalBookUrl(
    ela.purchase_url,
    ela.required_query_params,
    {
      utm_source: "instagram",
      utm_medium: "bio",
      utm_campaign: "lancamento",
    }
  );
  assert.ok(literareWithUtm);
  const parsed = new URL(literareWithUtm);
  assert.equal(parsed.hostname, "loja.literarebooks.com.br");
  assert.equal(parsed.searchParams.get("parceiro"), "11972");
  assert.equal(parsed.searchParams.get("utm_source"), "instagram");

  // Mesmo se alguém passar URL sem parceiro ou com parceiro diferente, required_query_params restaura 11972
  const forged = buildExternalBookUrl(
    "https://loja.literarebooks.com.br/nao-ficcao/ela-infinito-movimento-volume-2?parceiro=00000",
    ela.required_query_params
  );
  assert.equal(new URL(forged!).searchParams.get("parceiro"), "11972");

  // Inquebráveis fica sem compra enquanto não houver link oficial confirmado
  assert.equal(inquebraveis.purchase_url, null);
  assert.equal(buildExternalBookUrl(inquebraveis.purchase_url), null);
});

test("Sanitização de URL bloqueia protocolos perigosos e http inseguro", () => {
  assert.equal(sanitizeExternalUrl("javascript:alert(1)"), null);
  assert.equal(sanitizeExternalUrl("data:text/html,<script>alert(1)</script>"), null);
  assert.equal(sanitizeExternalUrl("http://site-inseguro.com"), null);
  assert.equal(sanitizeExternalUrl("//evil.example/path"), null);
  assert.equal(sanitizeExternalUrl("/contato"), "/contato");
  assert.equal(
    sanitizeExternalUrl("https://www.amazon.com.br/dp/B0FK2YPK3Y"),
    "https://www.amazon.com.br/dp/B0FK2YPK3Y"
  );
});

test("WhatsApp ausente ou inválido retorna null e nunca monta link wa.me quebrado", () => {
  assert.equal(buildWhatsAppUrl(null, "Olá"), null);
  assert.equal(buildWhatsAppUrl("", "Olá"), null);
  assert.equal(buildWhatsAppUrl("12345", "Olá"), null);
  assert.equal(buildWhatsAppUrl("00000000000", "Olá"), null);
  assert.equal(buildWhatsAppUrl("abc-def-ghij", "Olá"), null);

  const valid = buildWhatsAppUrl("+55 (11) 98765-4321", "Olá, quero saber da mentoria");
  assert.equal(
    valid,
    "https://wa.me/5511987654321?text=Ol%C3%A1%2C%20quero%20saber%20da%20mentoria"
  );
});

test("UTM descarta PII (e-mail ou telefone) e CSV neutraliza fórmulas", () => {
  assert.equal(sanitizeTrackingValue("usuario@dominio.com"), null);
  assert.equal(sanitizeTrackingValue("+55 11 99887-7665"), null);
  assert.equal(sanitizeTrackingValue("instagram_stories"), "instagram_stories");

  assert.equal(escapeCsvCell("=CMD|' /C calc'!A0"), `"'=CMD|' /C calc'!A0"`);
  assert.equal(escapeCsvCell("+1+1"), `"'+1+1"`);
  assert.equal(escapeCsvCell("-2+3"), `"'-2+3"`);
  assert.equal(escapeCsvCell("@SUM(A1:A2)"), `"'@SUM(A1:A2)"`);
  assert.equal(escapeCsvCell('Texto normal "aspas"'), `"Texto normal ""aspas"""`);
});

test("Token HMAC de prévia protegida rejeita adulteração e expiração", () => {
  const secret = "segredo-de-teste-com-entropia";
  const now = 1_800_000_000;
  const token = signPreviewToken("book", "id-123", now + 600, secret);

  assert.equal(verifyPreviewToken("book", "id-123", now + 600, token, secret, now), true);
  assert.equal(verifyPreviewToken("book", "id-999", now + 600, token, secret, now), false);
  assert.equal(
    verifyPreviewToken("book", "id-123", now + 600, token, secret, now + 700),
    false
  );
});
