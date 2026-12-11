"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  INQUIRY_CATEGORY_LABELS,
  INQUIRY_PUBLIC_CATEGORIES,
  PARTNERSHIP_TYPE_LABELS,
  type BookRecord,
  type InquiryCategory,
  type PartnershipType,
} from "@/lib/types/domain";

interface InquiryFormProps {
  defaultCategory: InquiryCategory;
  allowCategoryChange?: boolean;
  categoryOptions?: InquiryCategory[];
  books: Pick<BookRecord, "id" | "slug" | "title">[];
  defaultBookSlug?: string | null;
  mentorshipId?: string | null;
  projectId?: string | null;
  eventId?: string | null;
  socialActionId?: string | null;
  sourcePath: string;
  ctaOrigin: string;
  submitLabel: string;
  heading: string;
  description?: string;
  disclaimer?: string;
  isPersistenceConfigured: boolean;
  showLectureFields?: boolean;
  showOrganizationField?: boolean;
  showPartnershipType?: boolean;
  defaultPartnershipType?: PartnershipType | null;
  utm?: {
    utmSource?: string | null;
    utmMedium?: string | null;
    utmCampaign?: string | null;
    utmContent?: string | null;
  };
}

function createToken(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "00000000-0000-4000-8000-000000000000".replace(/0/g, () =>
    Math.floor(Math.random() * 16).toString(16)
  );
}

/**
 * Formulário acessível seguindo os guias `forms` e `accessible-error-announcement`
 * do Modern Web Guidance:
 * - Coluna única, rótulos visíveis empilhados e alvos de toque >= 48px
 * - `aria-invalid="false"` inicial sincronizado apenas após interação (`blur`/`submit`)
 * - Erros vinculados dinamicamente em `aria-describedby` somente quando visíveis
 * - Uma única região `aria-live="polite"` para anúncio não intrusivo
 * - Estado offline honesto e feedback transparente quando persistência não está configurada
 */
export function InquiryForm({
  defaultCategory,
  allowCategoryChange = false,
  categoryOptions = INQUIRY_PUBLIC_CATEGORIES,
  books,
  defaultBookSlug = null,
  mentorshipId = null,
  projectId = null,
  eventId = null,
  socialActionId = null,
  sourcePath,
  ctaOrigin,
  submitLabel,
  heading,
  description,
  disclaimer,
  isPersistenceConfigured,
  showLectureFields = false,
  showOrganizationField = false,
  showPartnershipType = false,
  defaultPartnershipType = null,
  utm,
}: InquiryFormProps) {
  const formId = useId();
  const headingId = `${formId}-heading`;
  const formRef = useRef<HTMLFormElement>(null);

  const [category, setCategory] = useState<InquiryCategory>(defaultCategory);
  const [bookSlug, setBookSlug] = useState<string>(defaultBookSlug ?? "");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [organization, setOrganization] = useState("");
  const [partnershipType, setPartnershipType] = useState<PartnershipType | "">(
    defaultPartnershipType ?? ""
  );
  const [city, setCity] = useState("");
  const [preferredDateText, setPreferredDateText] = useState("");
  const [message, setMessage] = useState("");
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [website, setWebsite] = useState(""); // honeypot

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const [isOffline, setIsOffline] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error" | "warning";
    text: string;
  } | null>(null);

  // Token único por tentativa lógica para evitar duplicação em cliques repetidos
  const submissionTokenRef = useRef<string>(createToken());
  const announceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const syncOnline = () => setIsOffline(!navigator.onLine);
    syncOnline();
    window.addEventListener("online", syncOnline);
    window.addEventListener("offline", syncOnline);
    return () => {
      window.removeEventListener("online", syncOnline);
      window.removeEventListener("offline", syncOnline);
      if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
    };
  }, []);

  const announcePolite = useCallback((text: string) => {
    if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
    setLiveAnnouncement("");
    announceTimerRef.current = setTimeout(() => {
      setLiveAnnouncement(text);
    }, 350);
  }, []);

  const needsBookSelection = category === "mentoria" || category === "livro";
  const showOrgFields =
    showLectureFields ||
    showOrganizationField ||
    category === "palestra" ||
    category === "parceria" ||
    category === "empreendedorismo";
  const showPartnershipSelect = showPartnershipType || category === "parceria";
  const showEventDateHint = showLectureFields || category === "palestra";

  const selectedBook = useMemo(
    () => books.find((b) => b.slug === bookSlug) ?? null,
    [books, bookSlug]
  );

  const validateFields = useCallback(
    (values: {
      name: string;
      email: string;
      whatsapp: string;
      category: InquiryCategory;
      bookSlug: string;
      privacyAccepted: boolean;
    }): Record<string, string> => {
      const errs: Record<string, string> = {};
      if (values.name.trim().length < 2) {
        errs.name = "Informe seu nome para podermos retornar o contato.";
      }
      const cleanEmail = values.email.trim();
      const cleanWhatsapp = values.whatsapp.trim();
      if (!cleanEmail && !cleanWhatsapp) {
        errs.email = "Informe pelo menos um canal de retorno: e-mail ou WhatsApp.";
      } else {
        if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
          errs.email = "Informe um endereço de e-mail válido.";
        }
        if (cleanWhatsapp) {
          const digits = cleanWhatsapp.replace(/\D/g, "");
          if (digits.length < 10 || digits.length > 15) {
            errs.whatsapp = "Informe um número de WhatsApp com DDD (10 a 15 dígitos).";
          }
        }
      }
      if (values.category === "mentoria" && !values.bookSlug) {
        errs.bookSlug = "Escolha o livro associado à mentoria de interesse.";
      }
      if (!values.privacyAccepted) {
        errs.privacyAccepted =
          "Confirme que tomou ciência da Política de Privacidade para enviar.";
      }
      return errs;
    },
    []
  );

  const handleFieldBlur = (fieldName: string) => {
    setTouched((prev) => ({ ...prev, [fieldName]: true }));
    const errs = validateFields({
      name,
      email,
      whatsapp,
      category,
      bookSlug,
      privacyAccepted,
    });
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (errs[fieldName]) {
        next[fieldName] = errs[fieldName];
        announcePolite(errs[fieldName]);
      } else {
        delete next[fieldName];
      }
      return next;
    });
  };

  const clearFieldErrorOnInput = (fieldName: string) => {
    if (fieldErrors[fieldName]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[fieldName];
        return next;
      });
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatusMessage(null);

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setIsOffline(true);
      setStatusMessage({
        type: "error",
        text: "Você está sem conexão com a internet no momento. Nenhuma mensagem foi enviada — reconecte-se e tente novamente.",
      });
      return;
    }

    const errs = validateFields({
      name,
      email,
      whatsapp,
      category,
      bookSlug,
      privacyAccepted,
    });

    setTouched({
      name: true,
      email: true,
      whatsapp: true,
      bookSlug: true,
      privacyAccepted: true,
    });
    setFieldErrors(errs);

    const firstErrorKey = Object.keys(errs)[0];
    if (firstErrorKey) {
      const firstInput = formRef.current?.querySelector<HTMLElement>(
        `[data-field="${firstErrorKey}"]`
      );
      firstInput?.focus();
      announcePolite(`Revise o formulário: ${errs[firstErrorKey]}`);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionToken: submissionTokenRef.current,
          category,
          name: name.trim(),
          email: email.trim() || undefined,
          whatsapp: whatsapp.trim() || undefined,
          message: message.trim() || undefined,
          organization: organization.trim() || undefined,
          partnershipType: partnershipType || undefined,
          city: city.trim() || undefined,
          preferredDateText: preferredDateText.trim() || undefined,
          bookId: selectedBook?.id ?? undefined,
          bookSlug: bookSlug || undefined,
          mentorshipId: mentorshipId ?? undefined,
          projectId: projectId ?? undefined,
          eventId: eventId ?? undefined,
          socialActionId: socialActionId ?? undefined,
          sourcePath,
          ctaOrigin,
          utmSource: utm?.utmSource ?? undefined,
          utmMedium: utm?.utmMedium ?? undefined,
          utmCampaign: utm?.utmCampaign ?? undefined,
          utmContent: utm?.utmContent ?? undefined,
          marketingOptIn,
          privacyAccepted,
          website,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.ok) {
        if (data?.fieldErrors) {
          setFieldErrors(data.fieldErrors);
          const serverFirst = Object.keys(data.fieldErrors)[0];
          if (serverFirst) {
            formRef.current
              ?.querySelector<HTMLElement>(`[data-field="${serverFirst}"]`)
              ?.focus();
          }
        }
        setStatusMessage({
          type: response.status === 503 ? "warning" : "error",
          text:
            data?.message ??
            "Não foi possível concluir o envio neste momento. Tente novamente em instantes.",
        });
        return;
      }

      // Somente após confirmação real do servidor renovamos o token para uma eventual nova mensagem
      submissionTokenRef.current = createToken();
      setName("");
      setEmail("");
      setWhatsapp("");
      setOrganization("");
      setPartnershipType("");
      setCity("");
      setPreferredDateText("");
      setMessage("");
      setMarketingOptIn(false);
      setPrivacyAccepted(false);
      setTouched({});
      setFieldErrors({});
      setStatusMessage({
        type: "success",
        text: data.message,
      });
    } catch {
      setStatusMessage({
        type: "error",
        text: "Não houve resposta do servidor. Verifique sua conexão e tente novamente.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-[14px] border border-ink bg-surface p-6 shadow-[0_14px_34px_-24px_rgba(26,24,22,0.3)] sm:p-8"
    >
      <div className="mb-6 border-b border-border-subtle pb-5">
        <h2
          id={headingId}
          className="font-editorial text-2xl leading-tight font-semibold text-ink sm:text-3xl"
        >
          {heading}
        </h2>
        {description ? (
          <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-muted sm:text-base">
            {description}
          </p>
        ) : null}
      </div>

      {!isPersistenceConfigured ? (
        <div
          role="note"
          className="mb-6 rounded-[10px] border border-gold bg-canvas px-4 py-3.5 text-sm leading-relaxed text-ink"
        >
          <strong className="font-semibold">Prévia local em preparação:</strong> o
          armazenamento de mensagens ainda será ativado com a conexão do ambiente
          definitivo. Ao testar o envio agora, a validação funciona normalmente e o
          sistema informa com transparência que nenhuma mensagem foi gravada.
        </div>
      ) : null}

      {isOffline ? (
        <div
          role="alert"
          className="mb-6 rounded-[10px] border border-danger/50 bg-[#FFF5F5] px-4 py-3 text-sm text-danger"
        >
          Sem conexão com a internet no momento. O formulário exige conexão ativa para
          registrar sua mensagem com segurança.
        </div>
      ) : null}

      {/* Região única polida para anúncios de erro acessíveis */}
      <div aria-live="polite" className="visually-hidden">
        {liveAnnouncement}
      </div>

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        method="POST"
        action="/api/inquiries"
        aria-labelledby={headingId}
        noValidate
        className="space-y-5"
      >
        {/* Honeypot invisível para tecnologia assistiva e teclado */}
        <div className="visually-hidden" aria-hidden="true">
          <label htmlFor={`${formId}-website`}>Não preencha este campo</label>
          <input
            id={`${formId}-website`}
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        {allowCategoryChange ? (
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${formId}-category`}
              className="text-sm font-semibold text-ink"
            >
              Assunto do contato <span aria-hidden="true">*</span>
            </label>
            <select
              id={`${formId}-category`}
              name="category"
              data-field="category"
              value={category}
              onChange={(e) => setCategory(e.target.value as InquiryCategory)}
              aria-invalid="false"
              className="editorial-input"
            >
              {categoryOptions.map((key) => (
                <option key={key} value={key}>
                  {INQUIRY_CATEGORY_LABELS[key]}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <input type="hidden" name="category" value={category} />
        )}

        {needsBookSelection && books.length > 0 ? (
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${formId}-book`}
              className="text-sm font-semibold text-ink"
            >
              Livro relacionado{" "}
              {category === "mentoria" ? <span aria-hidden="true">*</span> : "(opcional)"}
            </label>
            <select
              id={`${formId}-book`}
              name="bookSlug"
              data-field="bookSlug"
              data-error={`${formId}-book-error`}
              required={category === "mentoria"}
              value={bookSlug}
              onChange={(e) => {
                setBookSlug(e.target.value);
                clearFieldErrorOnInput("bookSlug");
              }}
              onBlur={() => handleFieldBlur("bookSlug")}
              aria-invalid={
                Boolean(touched.bookSlug && fieldErrors.bookSlug) ? "true" : "false"
              }
              aria-describedby={
                touched.bookSlug && fieldErrors.bookSlug
                  ? `${formId}-book-error`
                  : undefined
              }
              className="editorial-input"
            >
              <option value="">Selecione um livro</option>
              {books.map((book) => (
                <option key={book.id} value={book.slug}>
                  {book.title}
                </option>
              ))}
            </select>
            {touched.bookSlug && fieldErrors.bookSlug ? (
              <p id={`${formId}-book-error`} className="text-sm font-medium text-danger">
                {fieldErrors.bookSlug}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${formId}-name`} className="text-sm font-semibold text-ink">
            Nome <span aria-hidden="true">*</span>
          </label>
          <input
            id={`${formId}-name`}
            name="name"
            type="text"
            required
            maxLength={120}
            autoComplete="name"
            enterKeyHint="next"
            data-field="name"
            data-error={`${formId}-name-error`}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearFieldErrorOnInput("name");
            }}
            onBlur={() => handleFieldBlur("name")}
            aria-invalid={Boolean(touched.name && fieldErrors.name) ? "true" : "false"}
            aria-describedby={
              touched.name && fieldErrors.name ? `${formId}-name-error` : undefined
            }
            className="editorial-input"
          />
          {touched.name && fieldErrors.name ? (
            <p id={`${formId}-name-error`} className="text-sm font-medium text-danger">
              {fieldErrors.name}
            </p>
          ) : null}
        </div>

        <fieldset className="space-y-4 rounded-[10px] border border-border-subtle bg-canvas/50 p-4">
          <legend className="px-1.5 text-sm font-semibold text-ink">
            Canal de retorno (informe e-mail, WhatsApp ou ambos)
          </legend>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={`${formId}-email`} className="text-sm font-medium text-ink">
              E-mail
            </label>
            <input
              id={`${formId}-email`}
              name="email"
              type="email"
              maxLength={180}
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              data-field="email"
              data-error={`${formId}-email-error`}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldErrorOnInput("email");
              }}
              onBlur={() => handleFieldBlur("email")}
              aria-invalid={
                Boolean(touched.email && fieldErrors.email) ? "true" : "false"
              }
              aria-describedby={
                touched.email && fieldErrors.email ? `${formId}-email-error` : undefined
              }
              className="editorial-input"
            />
            {touched.email && fieldErrors.email ? (
              <p id={`${formId}-email-error`} className="text-sm font-medium text-danger">
                {fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${formId}-whatsapp`}
              className="text-sm font-medium text-ink"
            >
              WhatsApp (com DDD)
            </label>
            <input
              id={`${formId}-whatsapp`}
              name="whatsapp"
              type="tel"
              inputMode="tel"
              maxLength={32}
              autoComplete="tel"
              enterKeyHint="next"
              placeholder="(11) 99999-9999"
              data-field="whatsapp"
              data-error={`${formId}-whatsapp-error`}
              value={whatsapp}
              onChange={(e) => {
                setWhatsapp(e.target.value);
                clearFieldErrorOnInput("whatsapp");
                clearFieldErrorOnInput("email");
              }}
              onBlur={() => handleFieldBlur("whatsapp")}
              aria-invalid={
                Boolean(touched.whatsapp && fieldErrors.whatsapp) ? "true" : "false"
              }
              aria-describedby={
                touched.whatsapp && fieldErrors.whatsapp
                  ? `${formId}-whatsapp-error`
                  : `${formId}-whatsapp-hint`
              }
              className="editorial-input"
            />
            <span id={`${formId}-whatsapp-hint`} className="text-xs text-muted">
              Usado apenas para retornar sua mensagem.
            </span>
            {touched.whatsapp && fieldErrors.whatsapp ? (
              <p
                id={`${formId}-whatsapp-error`}
                className="text-sm font-medium text-danger"
              >
                {fieldErrors.whatsapp}
              </p>
            ) : null}
          </div>
        </fieldset>

        {showPartnershipSelect ? (
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`${formId}-partnership-type`}
              className="text-sm font-semibold text-ink"
            >
              Tipo de parceria ou área de colaboração (opcional)
            </label>
            <select
              id={`${formId}-partnership-type`}
              name="partnershipType"
              value={partnershipType}
              onChange={(e) =>
                setPartnershipType(e.target.value as PartnershipType | "")
              }
              aria-invalid="false"
              className="editorial-input"
            >
              <option value="">Selecione uma área (opcional)</option>
              {(Object.keys(PARTNERSHIP_TYPE_LABELS) as PartnershipType[]).map(
                (key) => (
                  <option key={key} value={key}>
                    {PARTNERSHIP_TYPE_LABELS[key]}
                  </option>
                )
              )}
            </select>
          </div>
        ) : null}

        {showOrgFields ? (
          <div className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`${formId}-organization`}
                className="text-sm font-semibold text-ink"
              >
                Instituição, grupo ou evento (opcional)
              </label>
              <input
                id={`${formId}-organization`}
                name="organization"
                type="text"
                maxLength={160}
                autoComplete="organization"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                aria-invalid="false"
                className="editorial-input"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`${formId}-city`}
                className="text-sm font-semibold text-ink"
              >
                Cidade / Estado ou formato (opcional)
              </label>
              <input
                id={`${formId}-city`}
                name="city"
                type="text"
                maxLength={120}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                aria-invalid="false"
                className="editorial-input"
              />
            </div>

            {showEventDateHint ? (
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={`${formId}-preferred-date`}
                  className="text-sm font-semibold text-ink"
                >
                  Período ou data pretendida (opcional)
                </label>
                <input
                  id={`${formId}-preferred-date`}
                  name="preferredDateText"
                  type="text"
                  maxLength={80}
                  placeholder="Ex.: segundo semestre, data a definir"
                  value={preferredDateText}
                  onChange={(e) => setPreferredDateText(e.target.value)}
                  aria-invalid="false"
                  className="editorial-input"
                />
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`${formId}-message`}
            className="text-sm font-semibold text-ink"
          >
            Mensagem (opcional)
          </label>
          <textarea
            id={`${formId}-message`}
            name="message"
            rows={4}
            maxLength={1500}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            aria-invalid="false"
            aria-describedby={`${formId}-message-hint`}
            className="editorial-input min-h-[112px] resize-y"
          />
          <span id={`${formId}-message-hint`} className="text-xs text-muted">
            Até 1.500 caracteres. Compartilhe o contexto que considerar útil.
          </span>
        </div>

        <div className="space-y-3 border-t border-border-subtle pt-4">
          <div className="flex items-start gap-3">
            <input
              id={`${formId}-privacy`}
              name="privacyAccepted"
              type="checkbox"
              required
              data-field="privacyAccepted"
              data-error={`${formId}-privacy-error`}
              checked={privacyAccepted}
              onChange={(e) => {
                setPrivacyAccepted(e.target.checked);
                clearFieldErrorOnInput("privacyAccepted");
              }}
              onBlur={() => handleFieldBlur("privacyAccepted")}
              aria-invalid={
                Boolean(touched.privacyAccepted && fieldErrors.privacyAccepted)
                  ? "true"
                  : "false"
              }
              aria-describedby={
                touched.privacyAccepted && fieldErrors.privacyAccepted
                  ? `${formId}-privacy-error`
                  : undefined
              }
              className="mt-1 h-5 w-5 shrink-0 accent-[#1A1816]"
            />
            <label
              htmlFor={`${formId}-privacy`}
              className="text-sm leading-relaxed text-ink"
            >
              Estou ciente de que meus dados serão usados exclusivamente para responder a
              esta manifestação, conforme a{" "}
              <Link
                href="/privacidade"
                className="font-medium text-gold-deep underline underline-offset-4 hover:text-ink"
              >
                Política de Privacidade
              </Link>
              . <span aria-hidden="true">*</span>
            </label>
          </div>
          {touched.privacyAccepted && fieldErrors.privacyAccepted ? (
            <p
              id={`${formId}-privacy-error`}
              className="text-sm font-medium text-danger"
            >
              {fieldErrors.privacyAccepted}
            </p>
          ) : null}

          <div className="flex items-start gap-3">
            <input
              id={`${formId}-marketing`}
              name="marketingOptIn"
              type="checkbox"
              checked={marketingOptIn}
              onChange={(e) => setMarketingOptIn(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 accent-[#1A1816]"
            />
            <label
              htmlFor={`${formId}-marketing`}
              className="text-sm leading-relaxed text-muted"
            >
              Desejo também receber avisos futuros sobre novos livros, encontros e
              projetos (opcional).
            </label>
          </div>
        </div>

        {disclaimer ? (
          <p className="text-xs leading-relaxed text-muted">{disclaimer}</p>
        ) : null}

        {statusMessage ? (
          <div
            role={statusMessage.type === "success" ? "status" : "alert"}
            className={`rounded-[10px] border px-4 py-3.5 text-sm leading-relaxed ${
              statusMessage.type === "success"
                ? "border-success/50 bg-[#F2F8F4] text-success"
                : statusMessage.type === "warning"
                  ? "border-gold bg-canvas text-ink"
                  : "border-danger/50 bg-[#FFF5F5] text-danger"
            }`}
          >
            {statusMessage.text}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={submitting || isOffline}
          className="btn-primary w-full sm:w-auto"
        >
          {submitting ? "Enviando..." : submitLabel}
        </button>
      </form>
    </section>
  );
}
