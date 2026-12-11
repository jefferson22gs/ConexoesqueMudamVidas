import assert from "node:assert/strict";
import test from "node:test";
import {
  processInquirySubmission,
  type EmailNotifier,
  type InquiryPersistenceAdapter,
} from "../src/lib/repositories/inquiries-service.ts";

function createInMemoryAdapter() {
  const rows: Array<{
    id: string;
    submission_token: string;
    category: string;
    book_id: string | null;
    mentorship_id: string | null;
    partnership_type: string | null;
    social_action_id: string | null;
    email_notification_status: string;
  }> = [];
  const rateCounts = new Map<string, number>();

  const adapter: InquiryPersistenceAdapter = {
    async checkAndIncrementRateLimit(fingerprintHash, maxPerWindow) {
      const current = rateCounts.get(fingerprintHash) ?? 0;
      if (current >= maxPerWindow) return false;
      rateCounts.set(fingerprintHash, current + 1);
      return true;
    },
    async findBySubmissionToken(token) {
      const hit = rows.find((r) => r.submission_token === token);
      return hit ? { id: hit.id } : null;
    },
    async resolveBookId({ bookId, bookSlug }) {
      if (
        bookSlug === "da-dor-a-sua-maior-forca" ||
        bookId === "11111111-1111-4111-8111-111111111101"
      ) {
        return "11111111-1111-4111-8111-111111111101";
      }
      return null;
    },
    async resolveMentorship(mentorshipId) {
      if (mentorshipId === "33333333-3333-4333-8333-333333333301") {
        return {
          mentorship_kind: "livro",
          book_id: "11111111-1111-4111-8111-111111111101",
        };
      }
      if (mentorshipId === "33333333-3333-4333-8333-333333333399") {
        return {
          mentorship_kind: "geral",
          book_id: null,
        };
      }
      return null;
    },
    async verifyProjectExists() {
      return true;
    },
    async verifyEventExists() {
      return true;
    },
    async verifySocialActionExists(id) {
      return id === "66666666-6666-4666-8666-666666666601";
    },
    async insertInquiry(row) {
      const id = `inq-${rows.length + 1}`;
      rows.push({
        id,
        submission_token: row.submission_token,
        category: row.category,
        book_id: row.book_id,
        mentorship_id: row.mentorship_id,
        partnership_type: row.partnership_type,
        social_action_id: row.social_action_id,
        email_notification_status: row.email_notification_status,
      });
      return { id, created_at: new Date().toISOString() };
    },
    async updateEmailStatus(inquiryId, status) {
      const target = rows.find((r) => r.id === inquiryId);
      if (target) target.email_notification_status = status;
    },
  };

  return { adapter, rows };
}

const VALID_BASE = {
  submissionToken: "aaaaaaaa-1111-4111-8111-111111111111",
  category: "mentoria",
  name: "Maria Clara",
  email: "maria@exemplo.test",
  bookSlug: "da-dor-a-sua-maior-forca",
  sourcePath: "/livros/da-dor-a-sua-maior-forca",
  ctaOrigin: "livro_mentoria_da-dor",
  privacyAccepted: true,
};

test("Sem persistência configurada, retorna 503 honesto e jamais exibe sucesso fictício", async () => {
  const res = await processInquirySubmission({
    rawPayload: VALID_BASE,
    clientFingerprint: "127.0.0.1",
    persistence: null,
    notifier: null,
  });

  assert.equal(res.ok, false);
  if (!res.ok) {
    assert.equal(res.status, 503);
    assert.equal(res.code, "PERSISTENCE_NOT_CONFIGURED");
  }
});

test("Reenvio com o mesmo submissionToken é idempotente e não duplica nem reenvia e-mail", async () => {
  const { adapter, rows } = createInMemoryAdapter();
  let emailsSent = 0;
  const notifier: EmailNotifier = {
    async sendInquiryAlert() {
      emailsSent += 1;
    },
  };

  const first = await processInquirySubmission({
    rawPayload: VALID_BASE,
    clientFingerprint: "127.0.0.1",
    persistence: adapter,
    notifier,
  });
  const second = await processInquirySubmission({
    rawPayload: VALID_BASE,
    clientFingerprint: "127.0.0.1",
    persistence: adapter,
    notifier,
  });

  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  if (first.ok && second.ok) {
    assert.equal(first.idempotent, false);
    assert.equal(second.idempotent, true);
    assert.equal(first.inquiryId, second.inquiryId);
  }
  assert.equal(rows.length, 1, "Não pode duplicar registro no banco");
  assert.equal(emailsSent, 1, "Não pode reenviar e-mail em clique repetido");
});

test("Falha no envio de e-mail não perde nem duplica o contato já persistido", async () => {
  const { adapter, rows } = createInMemoryAdapter();
  const failingNotifier: EmailNotifier = {
    async sendInquiryAlert() {
      throw new Error("Resend indisponível");
    },
  };

  const res = await processInquirySubmission({
    rawPayload: {
      ...VALID_BASE,
      submissionToken: "bbbbbbbb-2222-4222-8222-222222222222",
    },
    clientFingerprint: "127.0.0.1",
    persistence: adapter,
    notifier: failingNotifier,
  });

  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.status, 201);
    assert.equal(res.emailNotificationStatus, "failed");
  }
  assert.equal(rows.length, 1);
  assert.equal(rows[0].email_notification_status, "failed");
});

test("Validação rejeita contato sem canal, mentoria sem livro, vínculo cruzado livro/geral e excesso de frequência", async () => {
  const { adapter } = createInMemoryAdapter();

  const noChannel = await processInquirySubmission({
    rawPayload: {
      ...VALID_BASE,
      email: "",
      whatsapp: "",
    },
    clientFingerprint: "127.0.0.1",
    persistence: adapter,
    notifier: null,
  });
  assert.equal(noChannel.ok, false);
  if (!noChannel.ok) assert.equal(noChannel.status, 422);

  const noBook = await processInquirySubmission({
    rawPayload: {
      ...VALID_BASE,
      bookSlug: "",
    },
    clientFingerprint: "127.0.0.1",
    persistence: adapter,
    notifier: null,
  });
  assert.equal(noBook.ok, false);
  if (!noBook.ok) assert.equal(noBook.status, 422);

  // Vínculo cruzado: mentoria_geral com mentorshipId de livro deve falhar 422
  const crossMismatch = await processInquirySubmission({
    rawPayload: {
      submissionToken: "eeeeeeee-5555-4555-8555-555555555555",
      category: "mentoria_geral",
      name: "Carlos Silva",
      email: "carlos@exemplo.test",
      mentorshipId: "33333333-3333-4333-8333-333333333301",
      privacyAccepted: true,
    },
    clientFingerprint: "127.0.0.1",
    persistence: adapter,
    notifier: null,
  });
  assert.equal(crossMismatch.ok, false);
  if (!crossMismatch.ok) {
    assert.equal(crossMismatch.status, 422);
    assert.equal(crossMismatch.code, "INVALID_RELATION");
  }

  // Mentoria geral com mentorshipId geral funciona
  const validGeral = await processInquirySubmission({
    rawPayload: {
      submissionToken: "ffffffff-6666-4666-8666-666666666666",
      category: "mentoria_geral",
      name: "Carlos Silva",
      email: "carlos@exemplo.test",
      mentorshipId: "33333333-3333-4333-8333-333333333399",
      privacyAccepted: true,
    },
    clientFingerprint: "127.0.0.1",
    persistence: adapter,
    notifier: null,
  });
  assert.equal(validGeral.ok, true);

  // Rate limit com teto 1 para verificar 429 na segunda tentativa distinta
  const okFirst = await processInquirySubmission({
    rawPayload: {
      ...VALID_BASE,
      submissionToken: "cccccccc-3333-4333-8333-333333333333",
    },
    clientFingerprint: "ip-limitado",
    persistence: adapter,
    notifier: null,
    maxRequestsPer15Min: 1,
  });
  assert.equal(okFirst.ok, true);

  const limited = await processInquirySubmission({
    rawPayload: {
      ...VALID_BASE,
      submissionToken: "dddddddd-4444-4444-8444-444444444444",
    },
    clientFingerprint: "ip-limitado",
    persistence: adapter,
    notifier: null,
    maxRequestsPer15Min: 1,
  });
  assert.equal(limited.ok, false);
  if (!limited.ok) {
    assert.equal(limited.status, 429);
    assert.equal(limited.code, "RATE_LIMITED");
  }
});
