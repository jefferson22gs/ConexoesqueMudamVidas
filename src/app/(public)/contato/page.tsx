import type { Metadata } from "next";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { InquiryForm } from "@/components/InquiryForm";
import { resolveContactCategory } from "@/lib/content/contact-subjects";
import { isPersistenceConfigured } from "@/lib/env";
import {
  getPublicBooks,
  getPublicSiteSettings,
} from "@/lib/repositories/content-repository";
import { buildWhatsAppUrl } from "@/lib/security/urls";
import { canonicalFor } from "@/lib/seo";
import { INQUIRY_PUBLIC_CATEGORIES } from "@/lib/types/domain";

export const metadata: Metadata = {
  title: "Contato e Participação",
  description:
    "Entre em contato com Conexão que Muda Vidas escolhendo o assunto ideal: participação no movimento, livros, mentorias, palestras, encontros, parcerias, empreendedorismo, ações sociais ou coautoria.",
  alternates: canonicalFor("/contato"),
};

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(val: string | string[] | undefined): string | null {
  if (typeof val === "string") return val;
  if (Array.isArray(val) && val.length > 0) return val[0] ?? null;
  return null;
}

export default async function ContatoPage({ searchParams }: PageProps) {
  const [query, settings, books] = await Promise.all([
    searchParams,
    getPublicSiteSettings(),
    getPublicBooks(),
  ]);

  const rawSubject = firstParam(query.assunto) ?? firstParam(query.interesse);
  const defaultCategory = resolveContactCategory(rawSubject);

  const defaultBookSlug = firstParam(query.livro);
  const ctaOrigin = firstParam(query.cta) ?? "pagina_contato";
  const utm = {
    utmSource: firstParam(query.utm_source),
    utmMedium: firstParam(query.utm_medium),
    utmCampaign: firstParam(query.utm_campaign),
    utmContent: firstParam(query.utm_content),
  };

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsapp_number,
    settings.whatsapp_default_message
  );

  return (
    <div className="bg-canvas py-14 sm:py-20">
      <div className="mx-auto grid max-w-[1260px] grid-cols-1 items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5">
          <EditorialSectionHeader
            align="left"
            headingLevel="h1"
            eyebrow="Contato e participação"
            title="Escolha como deseja se conectar ao movimento"
            subtitle="Selecione o assunto no formulário ao lado para direcionar sua mensagem sobre participação, livros, mentorias, encontros, palestras, coautoria, empreendedorismo, voluntariado ou parcerias."
          />

          <div className="mt-8 space-y-4 rounded-[12px] border border-border-subtle bg-surface p-6">
            <h2 className="font-editorial text-2xl font-semibold text-ink">
              Canais disponíveis
            </h2>

            {whatsappHref ? (
              <div>
                <p className="text-sm text-muted">
                  Prefere iniciar uma conversa pelo aplicativo?
                </p>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold mt-3 text-sm"
                >
                  Abrir conversa no WhatsApp
                </a>
                <p className="mt-2 text-xs text-muted">
                  O botão abre o aplicativo WhatsApp com uma mensagem inicial — o envio
                  depende da sua confirmação no aplicativo.
                </p>
              </div>
            ) : null}

            {settings.contact_email ? (
              <p className="text-sm text-ink">
                E-mail direto:{" "}
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="font-medium text-gold-deep underline underline-offset-4"
                >
                  {settings.contact_email}
                </a>
              </p>
            ) : null}

            {!whatsappHref && !settings.contact_email ? (
              <p className="text-sm leading-relaxed text-muted">
                O formulário ao lado é o canal principal para registrar sua mensagem com
                contexto. Canais adicionais como WhatsApp e e-mail direto serão exibidos
                aqui assim que confirmados no painel da iniciativa.
              </p>
            ) : null}
          </div>
        </div>

        <div className="lg:col-span-7">
          <InquiryForm
            defaultCategory={defaultCategory}
            allowCategoryChange
            categoryOptions={INQUIRY_PUBLIC_CATEGORIES}
            books={books}
            defaultBookSlug={defaultBookSlug}
            sourcePath="/contato"
            ctaOrigin={ctaOrigin}
            heading="Envie sua mensagem"
            description="Preencha seus dados de retorno e conte em poucas palavras como podemos dialogar."
            submitLabel="Enviar mensagem"
            disclaimer="O envio registra sua solicitação para atendimento posterior — não configura contratação, matrícula, reserva de vaga ou doação."
            isPersistenceConfigured={isPersistenceConfigured()}
            utm={utm}
          />
        </div>
      </div>
    </div>
  );
}
