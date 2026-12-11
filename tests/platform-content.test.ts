import assert from "node:assert/strict";
import test from "node:test";
import {
  APPROVED_BOOKS,
  APPROVED_CONTENT_SECTIONS,
  APPROVED_EVENTS,
  APPROVED_OPPORTUNITIES,
  APPROVED_PARTNERS,
  APPROVED_PILLARS,
  APPROVED_PROGRAM_AREAS,
  APPROVED_SITE_SETTINGS,
  APPROVED_SOCIAL_ACTIONS,
} from "../src/lib/content/approved-seed.ts";
import { resolveContactCategory } from "../src/lib/content/contact-subjects.ts";

test("Seed público usa marca singular, assinatura oficial e não contém termos jurídicos ou comerciais inventados", () => {
  assert.equal(APPROVED_SITE_SETTINGS.brand_name, "Conexão que Muda Vidas");
  assert.equal(APPROVED_SITE_SETTINGS.brand_signature, "Idealização Simone Rodrigues");
  assert.equal(
    APPROVED_SITE_SETTINGS.tagline,
    "Conectando histórias, despertando talentos e transformando vidas."
  );

  const serialized = JSON.stringify({
    APPROVED_SITE_SETTINGS,
    APPROVED_PILLARS,
    APPROVED_PROGRAM_AREAS,
    APPROVED_BOOKS,
    APPROVED_CONTENT_SECTIONS,
  });

  assert.equal(
    /Conex(õ|o)es que Mudam/i.test(serialized),
    false,
    "Seed público não pode conter a marca no plural"
  );
  assert.equal(/\bCNPJ\b/i.test(serialized), false, "Seed público não pode mencionar CNPJ");
  assert.equal(/\bONG\b/i.test(serialized), false, "Seed público não pode mencionar ONG");
  assert.equal(
    /instituto registrado/i.test(serialized),
    false,
    "Seed público não pode alegar instituto registrado"
  );
  assert.equal(/R\$\s*\d/i.test(serialized), false, "Seed público não pode conter preços");
  assert.equal(
    /Vitória da Conquista/i.test(serialized),
    false,
    "Seed público não deve publicar cidade sugerida sem confirmação"
  );
});

test("Seis pilares, cinco frentes em planejamento e livro coletivo proposto seguem o contrato da Plataforma 2.0", () => {
  assert.deepEqual(
    APPROVED_PILLARS.map((p) => p.slug),
    [
      "direito-e-cidadania",
      "conexoes",
      "empreendedorismo",
      "empoderamento",
      "crescimento-pessoal",
      "transformacao-social",
    ]
  );

  assert.equal(APPROVED_PROGRAM_AREAS.length, 5);
  for (const area of APPROVED_PROGRAM_AREAS) {
    assert.equal(area.status, "planejamento");
  }

  const collectiveBook = APPROVED_BOOKS.find((b) => b.slug === "conexao-que-muda-vidas");
  assert.ok(collectiveBook, "Livro coletivo proposto deve constar no seed público");
  assert.equal(collectiveBook.editorial_status, "proposto");
  assert.equal(collectiveBook.purchase_url, null);
  assert.equal(collectiveBook.cover_image_url, null);

  assert.equal(APPROVED_EVENTS.length, 0);
  assert.equal(APPROVED_PARTNERS.length, 0);
  assert.equal(APPROVED_SOCIAL_ACTIONS.length, 0);
  assert.equal(APPROVED_OPPORTUNITIES.length, 0);
});

test("resolveContactCategory mapeia assuntos conhecidos e cai com segurança em 'geral'", () => {
  assert.equal(resolveContactCategory("participar"), "participacao");
  assert.equal(resolveContactCategory("parceria"), "parceria");
  assert.equal(resolveContactCategory("iniciativa"), "iniciativa");
  assert.equal(resolveContactCategory("palestra"), "palestra");
  assert.equal(resolveContactCategory("coautoria"), "coautoria");
  assert.equal(resolveContactCategory("voluntariado"), "voluntariado");
  assert.equal(resolveContactCategory("empreendedorismo"), "empreendedorismo");
  assert.equal(resolveContactCategory("encontro"), "encontro");
  assert.equal(resolveContactCategory("mentoria"), "mentoria_geral");
  assert.equal(resolveContactCategory(undefined), "geral");
  assert.equal(resolveContactCategory("<script>alert(1)</script>"), "geral");
  assert.equal(resolveContactCategory("consulta_invalida"), "geral");
});
