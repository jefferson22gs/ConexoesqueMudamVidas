import { getResendConfig, isPersistenceConfigured } from "../env.ts";
import { hashFingerprint } from "../security/urls.ts";
import { createSupabaseAdminClient } from "../supabase/admin.ts";
import {
  INQUIRY_CATEGORY_LABELS,
  type EmailNotificationStatus,
  type InquiryRecord,
} from "../types/domain.ts";
import {
  inquirySubmissionSchema,
  type InquirySubmissionInput,
} from "../validation/schemas.ts";

export interface InquiryPersistenceAdapter {
  checkAndIncrementRateLimit(fingerprintHash: string, maxPerWindow: number): Promise<boolean>;
  findBySubmissionToken(submissionToken: string): Promise<{ id: string } | null>;
  resolveBookId(input: { bookId: string | null; bookSlug: string | null }): Promise<string | null>;
  resolveMentorshipBookId(mentorshipId: string): Promise<string | null>;
  verifyProjectExists(projectId: string): Promise<boolean>;
  verifyEventExists(eventId: string): Promise<boolean>;
  insertInquiry(row: {
    submission_token: string;
    category: InquirySubmissionInput["category"];
    name: string;
    email: string | null;
    whatsapp: string | null;
    message: string | null;
    organization: string | null;
    city: string | null;
    preferred_date_text: string | null;
    book_id: string | null;
    mentorship_id: string | null;
    project_id: string | null;
    event_id: string | null;
    source_path: string;
    cta_origin: string | null;
    utm_source: string | null;
    utm_medium: string | null;
    utm_campaign: string | null;
    utm_content: string | null;
    marketing_opt_in: boolean;
    privacy_accepted: boolean;
    email_notification_status: EmailNotificationStatus;
  }): Promise<{ id: string; created_at: string }>;
  updateEmailStatus(inquiryId: string, status: EmailNotificationStatus): Promise<void>;
}

export interface EmailNotifier {
  sendInquiryAlert(payload: {
    inquiryId: string;
    categoryLabel: string;
    name: string;
    sourcePath: string;
    ctaOrigin: string | null;
    hasEmail: boolean;
    hasWhatsapp: boolean;
  }): Promise<void>;
}

export type SubmitInquiryResult =
  | {
      ok: true;
      status: 200 | 201;
      inquiryId: string;
      idempotent: boolean;
      emailNotificationStatus: EmailNotificationStatus;
      message: string;
    }
  | {
      ok: false;
      status: 400 | 422 | 429 | 500 | 503;
      code:
        | "VALIDATION_ERROR"
        | "SPAM_REJECTED"
        | "PERSISTENCE_NOT_CONFIGURED"
        | "RATE_LIMITED"
        | "INVALID_RELATION"
        | "PERSISTENCE_FAILED";
      message: string;
      fieldErrors?: Record<string, string>;
    };

/**
 * Fluxo principal de recepção de contatos:
 * 1) Validação rigorosa (Zod + honeypot)
 * 2) Verificação de persistência real (nunca retorna sucesso fictício!)
 * 3) Controle de frequência persistido
 * 4) Validação no servidor das relações (livro/mentoria/projeto/evento)
 * 5) Idempotência via submission_token
 * 6) Persistência no banco ANTES da notificação por e-mail
 * 7) E-mail opcional via Resend isolado (falha de e-mail não perde nem duplica o contato)
 */
export async function processInquirySubmission(params: {
  rawPayload: unknown;
  clientFingerprint: string;
  persistence: InquiryPersistenceAdapter | null;
  notifier: EmailNotifier | null;
  rateLimitSalt?: string;
  maxRequestsPer15Min?: number;
}): Promise<SubmitInquiryResult> {
  const parsed = inquirySubmissionSchema.safeParse(params.rawPayload);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      ok: false,
      status: 422,
      code: "VALIDATION_ERROR",
      message: "Verifique os campos destacados antes de enviar.",
      fieldErrors,
    };
  }

  const input = parsed.data;

  // Honeypot preenchido indica envio automatizado; bloqueia sem persistir
  if (input.website && input.website.trim().length > 0) {
    return {
      ok: false,
      status: 400,
      code: "SPAM_REJECTED",
      message: "Não foi possível validar o envio. Recarregue a página e tente novamente.",
    };
  }

  if (!params.persistence) {
    return {
      ok: false,
      status: 503,
      code: "PERSISTENCE_NOT_CONFIGURED",
      message:
        "O recebimento online de contatos ainda não está ativado neste ambiente. Nenhuma mensagem foi registrada — aguarde a ativação oficial.",
    };
  }

  try {
    // 1. Checagem de idempotência antes do rate-limit para cliques repetidos legítimos
    const existing = await params.persistence.findBySubmissionToken(input.submissionToken);
    if (existing) {
      return {
        ok: true,
        status: 200,
        inquiryId: existing.id,
        idempotent: true,
        emailNotificationStatus: "skipped_duplicate",
        message: "Sua manifestação já foi registrada. Obrigado pelo contato!",
      };
    }

    // 2. Rate limit distribuído (hash sem armazenar IP bruto)
    const fpHash = hashFingerprint(
      params.clientFingerprint || "unknown",
      params.rateLimitSalt ?? "conexoes-rate-limit"
    );
    const allowed = await params.persistence.checkAndIncrementRateLimit(
      fpHash,
      params.maxRequestsPer15Min ?? 8
    );
    if (!allowed) {
      return {
        ok: false,
        status: 429,
        code: "RATE_LIMITED",
        message: "Muitos envios em pouco tempo. Aguarde alguns minutos e tente novamente.",
      };
    }

    // 3. Validação de relações no servidor (não confiar em IDs enviados pelo navegador)
    let resolvedBookId: string | null = null;
    if (input.bookId || input.bookSlug) {
      resolvedBookId = await params.persistence.resolveBookId({
        bookId: input.bookId ?? null,
        bookSlug: input.bookSlug ?? null,
      });
      if (!resolvedBookId) {
        return {
          ok: false,
          status: 422,
          code: "INVALID_RELATION",
          message: "O livro selecionado não está disponível para vínculo.",
          fieldErrors: { bookSlug: "Selecione um livro válido da lista." },
        };
      }
    }

    if (input.category === "mentoria" && !resolvedBookId) {
      return {
        ok: false,
        status: 422,
        code: "INVALID_RELATION",
        message: "O interesse em mentoria precisa estar vinculado a um livro.",
        fieldErrors: { bookSlug: "Selecione o livro associado à mentoria." },
      };
    }

    let resolvedMentorshipId: string | null = null;
    if (input.mentorshipId) {
      const mentorshipBookId = await params.persistence.resolveMentorshipBookId(
        input.mentorshipId
      );
      if (!mentorshipBookId) {
        return {
          ok: false,
          status: 422,
          code: "INVALID_RELATION",
          message: "A mentoria selecionada não está disponível.",
        };
      }
      if (resolvedBookId && mentorshipBookId !== resolvedBookId) {
        return {
          ok: false,
          status: 422,
          code: "INVALID_RELATION",
          message: "A mentoria informada não corresponde ao livro selecionado.",
        };
      }
      resolvedBookId = mentorshipBookId;
      resolvedMentorshipId = input.mentorshipId;
    }

    let resolvedProjectId: string | null = null;
    if (input.projectId) {
      const exists = await params.persistence.verifyProjectExists(input.projectId);
      if (!exists) {
        return {
          ok: false,
          status: 422,
          code: "INVALID_RELATION",
          message: "O projeto selecionado não foi encontrado.",
        };
      }
      resolvedProjectId = input.projectId;
    }

    let resolvedEventId: string | null = null;
    if (input.eventId) {
      const exists = await params.persistence.verifyEventExists(input.eventId);
      if (!exists) {
        return {
          ok: false,
          status: 422,
          code: "INVALID_RELATION",
          message: "O evento selecionado não foi encontrado.",
        };
      }
      resolvedEventId = input.eventId;
    }

    // 4. Persistir no banco PRIMEIRO
    const saved = await params.persistence.insertInquiry({
      submission_token: input.submissionToken,
      category: input.category,
      name: input.name,
      email: input.email ?? null,
      whatsapp: input.whatsapp ?? null,
      message: input.message ?? null,
      organization: input.organization ?? null,
      city: input.city ?? null,
      preferred_date_text: input.preferredDateText ?? null,
      book_id: resolvedBookId,
      mentorship_id: resolvedMentorshipId,
      project_id: resolvedProjectId,
      event_id: resolvedEventId,
      source_path: input.sourcePath,
      cta_origin: input.ctaOrigin ?? null,
      utm_source: input.utmSource ?? null,
      utm_medium: input.utmMedium ?? null,
      utm_campaign: input.utmCampaign ?? null,
      utm_content: input.utmContent ?? null,
      marketing_opt_in: input.marketingOptIn,
      privacy_accepted: true,
      email_notification_status: params.notifier ? "not_configured" : "not_configured",
    });

    // 5. Etapa posterior: notificação opcional por e-mail sem comprometer a persistência
    let emailStatus: EmailNotificationStatus = "not_configured";
    if (params.notifier) {
      try {
        await params.notifier.sendInquiryAlert({
          inquiryId: saved.id,
          categoryLabel: INQUIRY_CATEGORY_LABELS[input.category],
          name: input.name,
          sourcePath: input.sourcePath,
          ctaOrigin: input.ctaOrigin ?? null,
          hasEmail: Boolean(input.email),
          hasWhatsapp: Boolean(input.whatsapp),
        });
        emailStatus = "sent";
      } catch {
        // Falha de e-mail NÃO reverte nem duplica o contato salvo
        emailStatus = "failed";
      }
      try {
        await params.persistence.updateEmailStatus(saved.id, emailStatus);
      } catch {
        // Atualização de status de aviso é melhor-esforço
      }
    }

    return {
      ok: true,
      status: 201,
      inquiryId: saved.id,
      idempotent: false,
      emailNotificationStatus: emailStatus,
      message:
        "Manifestação recebida com sucesso. Retornaremos pelo canal informado assim que possível.",
    };
  } catch {
    return {
      ok: false,
      status: 500,
      code: "PERSISTENCE_FAILED",
      message:
        "Não foi possível salvar sua mensagem agora por uma instabilidade temporária. Tente novamente em instantes.",
    };
  }
}

export function createSupabaseInquiryPersistence(): InquiryPersistenceAdapter | null {
  if (!isPersistenceConfigured()) return null;
  const admin = createSupabaseAdminClient();
  if (!admin) return null;

  return {
    async checkAndIncrementRateLimit(fingerprintHash, maxPerWindow) {
      const now = new Date();
      // Janela de 15 minutos arredondada
      const bucketMs = Math.floor(now.getTime() / (15 * 60 * 1000)) * (15 * 60 * 1000);
      const windowBucket = new Date(bucketMs).toISOString();

      const { data: existing } = await admin
        .from("inquiry_rate_limits")
        .select("hit_count")
        .eq("fingerprint_hash", fingerprintHash)
        .eq("window_bucket", windowBucket)
        .maybeSingle();

      if (!existing) {
        await admin.from("inquiry_rate_limits").insert({
          fingerprint_hash: fingerprintHash,
          window_bucket: windowBucket,
          hit_count: 1,
        });
        return true;
      }

      if (existing.hit_count >= maxPerWindow) {
        return false;
      }

      await admin
        .from("inquiry_rate_limits")
        .update({ hit_count: existing.hit_count + 1 })
        .eq("fingerprint_hash", fingerprintHash)
        .eq("window_bucket", windowBucket);
      return true;
    },

    async findBySubmissionToken(submissionToken) {
      const { data } = await admin
        .from("inquiries")
        .select("id")
        .eq("submission_token", submissionToken)
        .maybeSingle();
      return data ? { id: data.id } : null;
    },

    async resolveBookId({ bookId, bookSlug }) {
      let query = admin
        .from("books")
        .select("id")
        .eq("is_published", true)
        .eq("is_archived", false);
      if (bookId) {
        query = query.eq("id", bookId);
      } else if (bookSlug) {
        query = query.eq("slug", bookSlug);
      } else {
        return null;
      }
      const { data } = await query.maybeSingle();
      return data?.id ?? null;
    },

    async resolveMentorshipBookId(mentorshipId) {
      const { data } = await admin
        .from("mentorships")
        .select("book_id")
        .eq("id", mentorshipId)
        .eq("is_published", true)
        .eq("is_archived", false)
        .maybeSingle();
      return data?.book_id ?? null;
    },

    async verifyProjectExists(projectId) {
      const { data } = await admin
        .from("projects")
        .select("id")
        .eq("id", projectId)
        .eq("is_published", true)
        .eq("is_archived", false)
        .maybeSingle();
      return Boolean(data);
    },

    async verifyEventExists(eventId) {
      const { data } = await admin
        .from("events")
        .select("id")
        .eq("id", eventId)
        .eq("is_published", true)
        .eq("is_archived", false)
        .maybeSingle();
      return Boolean(data);
    },

    async insertInquiry(row) {
      const { data, error } = await admin
        .from("inquiries")
        .insert(row)
        .select("id, created_at")
        .single();
      if (error || !data) {
        throw error ?? new Error("Falha ao inserir contato.");
      }
      return data as { id: string; created_at: string };
    },

    async updateEmailStatus(inquiryId, status) {
      await admin
        .from("inquiries")
        .update({ email_notification_status: status })
        .eq("id", inquiryId);
    },
  };
}

export function createResendNotifier(): EmailNotifier | null {
  const cfg = getResendConfig();
  if (!cfg) return null;

  return {
    async sendInquiryAlert(payload) {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cfg.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: cfg.from,
          to: [cfg.to],
          subject: `[Conexões que Mudam Vidas] Novo contato: ${payload.categoryLabel}`,
          text: [
            `Uma nova manifestação de interesse foi registrada no painel administrativo.`,
            ``,
            `Assunto: ${payload.categoryLabel}`,
            `Nome: ${payload.name}`,
            `Origem: ${payload.sourcePath}`,
            payload.ctaOrigin ? `CTA: ${payload.ctaOrigin}` : null,
            `Canais informados: ${[
              payload.hasEmail ? "E-mail" : null,
              payload.hasWhatsapp ? "WhatsApp" : null,
            ]
              .filter(Boolean)
              .join(" e ")}`,
            `ID do registro: ${payload.inquiryId}`,
            ``,
            `Acesse o painel /admin/contatos para consultar os detalhes completos e responder.`,
          ]
            .filter((l) => l !== null)
            .join("\n"),
        }),
      });
      if (!response.ok) {
        throw new Error(`Resend HTTP ${response.status}`);
      }
    },
  };
}

export function buildInquiriesCsv(rows: InquiryRecord[]): string {
  const headers = [
    "ID",
    "Data",
    "Situacao",
    "Categoria",
    "Nome",
    "Email",
    "WhatsApp",
    "Organizacao",
    "Cidade",
    "Data Pretendida",
    "Mensagem",
    "Origem",
    "CTA",
    "UTM Source",
    "UTM Medium",
    "UTM Campaign",
    "Opt-in Novidades",
    "Notas Internas",
  ];
  // Import dinâmico local evitado; usa utilitário direto
  const escape = (value: unknown) => {
    const raw = value === null || value === undefined ? "" : String(value);
    const normalized = raw.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    const formulaUnsafe = /^[\t\r\n ]*[=+\-@]/.test(normalized) || normalized.startsWith("\t");
    const safe = formulaUnsafe ? `'${normalized}` : normalized;
    return `"${safe.replace(/"/g, '""')}"`;
  };

  const lines = [
    headers.map(escape).join(","),
    ...rows.map((r) =>
      [
        r.id,
        r.created_at,
        r.status,
        r.category,
        r.name,
        r.email ?? "",
        r.whatsapp ?? "",
        r.organization ?? "",
        r.city ?? "",
        r.preferred_date_text ?? "",
        r.message ?? "",
        r.source_path,
        r.cta_origin ?? "",
        r.utm_source ?? "",
        r.utm_medium ?? "",
        r.utm_campaign ?? "",
        r.marketing_opt_in ? "Sim" : "Não",
        r.internal_notes ?? "",
      ]
        .map(escape)
        .join(",")
    ),
  ];

  // UTF-8 BOM para compatibilidade com Excel em pt-BR
  return `\uFEFF${lines.join("\r\n")}`;
}
