import type { Metadata } from "next";
import Link from "next/link";
import { EditorialSectionHeader } from "@/components/EditorialSectionHeader";
import { getPublicSiteSettings } from "@/lib/repositories/content-repository";

export const metadata: Metadata = {
  title: "Política de Privacidade",
  description:
    "Como os dados pessoais enviados pelos formulários da plataforma Conexão que Muda Vidas são tratados, armazenados e protegidos.",
  alternates: { canonical: "/privacidade" },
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
          subtitle={`Aplicável ao funcionamento real do site ${settings.brand_name} (${settings.brand_signature}).`}
        />

        <div className="mt-8 space-y-6 rounded-[14px] border border-ink bg-surface p-6 text-base leading-relaxed text-ink-soft sm:p-10">
          <section>
            <h2 className="font-editorial text-2xl font-semibold text-ink">
              1. Quais dados coletamos
            </h2>
            <p className="mt-2">
              Coletamos apenas os dados que você informa voluntariamente nos formulários
              de contato e interesse do site: nome, e-mail e/ou WhatsApp, assunto
              escolhido, livro ou projeto relacionado, mensagem opcional e, quando
              aplicável a convites de palestras ou parcerias, organização, cidade e
              período pretendido. Também registramos o caminho de origem da página e
              parâmetros de campanha não pessoais (UTM), quando presentes.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-2xl font-semibold text-ink">
              2. Para que os dados são utilizados
            </h2>
            <p className="mt-2">
              Os dados enviados são usados exclusivamente para responder à sua
              solicitação, convite ou manifestação de interesse. O envio de comunicações
              futuras sobre novos livros, encontros ou projetos somente ocorre caso você
              marque voluntariamente a opção específica e desmarcada por padrão no
              formulário.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-2xl font-semibold text-ink">
              3. Armazenamento, acesso e provedores
            </h2>
            <p className="mt-2">
              Quando o ambiente de produção está ativo, as mensagens são armazenadas em
              banco de dados PostgreSQL gerenciado (Supabase), protegidas por controle de
              acesso em nível de linha (RLS) restrito exclusivamente a administradores
              autorizados. Quando habilitado, um aviso administrativo por e-mail pode ser
              disparado via Resend. Para proteção contra abusos, aplicamos controle de
              frequência utilizando apenas um identificador criptografado (hash) sem
              armazenar endereços IP em texto puro.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-2xl font-semibold text-ink">
              4. Cookies e cache do navegador (PWA)
            </h2>
            <p className="mt-2">
              Visitantes públicos navegam sem cookies de rastreamento publicitário.
              Cookies de sessão são utilizados somente na área administrativa
              autenticada. O recurso leve de aplicativo web (PWA) armazena em cache
              apenas arquivos públicos de interface para melhorar a navegação e nunca
              armazena páginas administrativas, respostas privadas ou dados enviados em
              formulários.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-2xl font-semibold text-ink">
              5. Links externos
            </h2>
            <p className="mt-2">
              Os botões de consulta ou compra de livros direcionam para páginas externas
              oficiais (como Amazon e Literare Books), que possuem políticas de
              privacidade próprias sob responsabilidade daquelas plataformas.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-2xl font-semibold text-ink">
              6. Seus direitos como titular
            </h2>
            <p className="mt-2">
              Você pode solicitar a confirmação de tratamento, atualização ou exclusão
              dos seus dados pessoais a qualquer momento através da página de{" "}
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
