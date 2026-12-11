import assert from "node:assert/strict";
import test from "node:test";
import {
  CONTENT_SECTION_OPTIONAL_FIELDS,
  omitUnsubmittedFields,
} from "../src/lib/admin/form-fields.ts";

test("omitUnsubmittedFields remove campos opcionais ausentes no FormData e preserva os enviados", () => {
  const formData = new FormData();
  formData.set("title", "Novo título");
  formData.set("body", "Novo texto principal");

  const parsedPayload = {
    eyebrow: null,
    title: "Novo título",
    subtitle: null,
    body: "Novo texto principal",
    cta_primary_label: null,
    cta_primary_href: null,
    cta_secondary_label: null,
    cta_secondary_href: null,
    image_url: null,
    image_alt: null,
    sort_order: 0,
    is_visible: true,
    is_published: true,
  };

  const result = omitUnsubmittedFields(
    parsedPayload,
    formData,
    CONTENT_SECTION_OPTIONAL_FIELDS
  );

  assert.equal("cta_secondary_label" in result, false);
  assert.equal("cta_secondary_href" in result, false);
  assert.equal("image_url" in result, false);
  assert.equal("eyebrow" in result, false);
  assert.equal("sort_order" in result, false);
  assert.equal(result.title, "Novo título");
  assert.equal(result.body, "Novo texto principal");
  assert.equal(result.is_visible, true);
  assert.equal(result.is_published, true);
});

test("omitUnsubmittedFields mantém campo enviado vazio para permitir limpeza intencional", () => {
  const formData = new FormData();
  formData.set("title", "Título mantido");
  formData.set("cta_secondary_label", "");
  formData.set("image_url", "");

  const parsedPayload = {
    title: "Título mantido",
    cta_secondary_label: null,
    cta_secondary_href: null,
    image_url: null,
  };

  const result = omitUnsubmittedFields(
    parsedPayload,
    formData,
    CONTENT_SECTION_OPTIONAL_FIELDS
  );

  assert.equal("cta_secondary_label" in result, true);
  assert.equal(result.cta_secondary_label, null);
  assert.equal("image_url" in result, true);
  assert.equal(result.image_url, null);
  assert.equal("cta_secondary_href" in result, false);
});
