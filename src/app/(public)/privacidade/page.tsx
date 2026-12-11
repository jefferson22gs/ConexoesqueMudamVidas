import type { Metadata } from "next";
import Link from "next/link";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { getPublicSiteSettings } from "@/lib/repositories/content-repository";
import { canonicalFor } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description:
    "Como os dados pessoais enviados pelos formulários da plataforma Conexão que Muda Vidas são tratados, armazenados e protegidos.",
  alternates: canonicalFor("/privacidade"),
};

export default async function PrivacidadePage() {
  const settings = await getPublicSiteSettings();

  return (
    <div className="bg-canvas py-14 sm:py-20">
      <article className="mx-auto max-w-[840px] px-4 sm:px-6 lg:px-8">
        <EditorialSectionHeader
          align="left"
          headingLevel="h1"
          eyebrow="Transparência e LGPD"
          title="Política de Privacidade"
          subtitle={`Aplicável ao funcionamento real da plataforma ${settings.brand_name} (${settings.brand_signature}).`}
        />

        <div className="mt-8 space-y-6 rounded-[14px] border border-ink bg-surface p-6 text-base leading-relaxed text-ink-soft sm:p-10">
          <section>
            <h2 className="font-editorial text-2xl font-semibold text-ink">
              1. Minimização e quais dados coletamos
            </h2>
            <p className="mt-2">
              Coletamos exclusivamente os dados que você informa voluntariamente nos
              formulários da plataforma: nome, ao menos um canal de retorno (e-mail ou
              WhatsApp), categoria da solicitação, mensagem opcional e, quando aplicável
              ao contexto, obra, mentoria, projeto, encontro ou ação social relacionada,
              além de organização, tipo de parceria, cidade e período estimado. Também
              registramos a página de origem e parâmetros não pessoais de campanha (UTM),
              quando presentes.
            </p>
            <p className="mt-2">
              Não solicitamos dados sensíveis, documentos pessoais, comprovantes,
              manuscritos nem informações financeiras nos cadastros iniciais.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-2xl font-semibold text-ink">
              2. Finalidade do uso dos dados
            </h2>
            <p className="mt-2">
              Os dados informados são utilizados apenas para registrar, triar e
              responder à solicitação que você enviou — seja sobre participação no
              movimento, livros, mentorias, encontros, palestras, coautoria,
              empreendedorismo, voluntariado em ações sociais ou propostas de parceria.
              Os formulários não formalizam contratos, matrículas, vagas nem cobranças.
            </p>
            <p className="mt-2">
              O envio eventual de novidades sobre futuros encontros, livros ou projetos
              depende de consentimento separado e desmarcado por padrão no formulário.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-2xl font-semibold text-ink">
              3. Armazenamento, acesso e operadores de dados
            </h2>
            <p className="mt-2">
              Quando a persistência do ambiente de produção está configurada, os
              registros são armazenados em banco de dados PostgreSQL gerenciado
              (Supabase), protegidos por controle de acesso em nível de linha (RLS)
              restrito a administradores autorizados da iniciativa. Quando configurado,
              o serviço de e-mail transacional (Resend) pode enviar um aviso interno à
              equipe responsável sem perder o registro em caso de indisponibilidade de
              e-mail.
            </p>
            <p className="mt-2">
              Para proteção contra envios automatizados e abusos, aplicamos controle de
              frequência utilizando apenas um identificador criptografado (hash), sem
              armazenar endereços IP em texto puro. Quando o ambiente não possui banco
              configurado, nenhum dado enviado pelo formulário é gravado.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-2xl font-semibold text-ink">
              4. Cookies e cache do navegador (PWA)
            </h2>
            <p className="mt-2">
              A navegação pública não utiliza cookies de rastreamento publicitário.
              Cookies de sessão são utilizados exclusivamente na área administrativa
              autenticada. O recurso leve de aplicativo web (PWA) armazena em cache
              apenas páginas e recursos públicos da interface, sem nunca armazenar
              rotas administrativas, autenticação, dados pessoais ou ações de escrita.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-2xl font-semibold text-ink">
              5. Links externos
            </h2>
            <p className="mt-2">
              Os links de consulta ou aquisição de livros direcionam para lojas externas
              oficiais (como Amazon e Literare Books), que operam sob termos e políticas
              de privacidade próprios.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-2xl font-semibold text-ink">
              6. Seus direitos como titular (LGPD)
            </h2>
            <p className="mt-2">
              Você pode solicitar confirmação de tratamento, acesso, correção,
              revogação de consentimento ou exclusão dos seus dados pessoais a qualquer
              momento pela página de{" "}
              <Link
                href="/contato"
                className="font-medium text-gold-deep underline underline-offset-4 hover:text-ink"
              >
                Contato
              </Link>
              {settings.contact_email ? (
                <>
                  {" "}
                  ou pelo e-mail{" "}
                  <a
                    href={`mailto:${settings.contact_email}`}
                    className="font-medium text-gold-deep underline underline-offset-4 hover:text-ink"
                  >
                    {settings.contact_email}
                  </a>
                </>
              ) : null}
              .
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
