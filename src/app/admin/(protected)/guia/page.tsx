export default function AdminGuiaPage() {
  return (
    <article className="space-y-6 rounded-[12px] border border-ink bg-surface p-6 sm:p-8">
      <h1 className="font-editorial text-3xl font-semibold text-ink">
        Guia rápido do painel administrativo 2.0
      </h1>
      <p className="text-sm leading-relaxed text-muted">
        Este resumo reúne as rotinas mais comuns do painel em linguagem direta. Contas
        com papel <strong>Editor de conteúdo</strong> editam textos, pilares, frentes,
        livros, mentorias, coautoria, projetos, eventos e ações sociais, sem acesso a
        dados pessoais de contatos, configurações da marca, parceiros, plano estratégico
        ou auditoria.
      </p>

      <ol className="list-decimal space-y-4 pl-5 text-sm leading-relaxed text-ink-soft">
        <li>
          <strong className="text-ink">
            Atualizar marca, manifesto, WhatsApp e redes sociais (admin):
          </strong>{" "}
          abra <em>Identidade e manifesto</em>, informe o WhatsApp com DDI e DDD (por
          exemplo, <code>5511999999999</code>) e salve. Deixar vazio oculta o botão
          automaticamente.
        </li>
        <li>
          <strong className="text-ink">
            Editar textos, seis pilares e cinco frentes:
          </strong>{" "}
          use <em>Textos e seções</em>, <em>Pilares</em> e <em>Frentes</em>. Mantenha o
          status transparente conforme o estágio real de cada frente ou projeto.
        </li>
        <li>
          <strong className="text-ink">Livros e proposta de coautoria:</strong> abra{" "}
          <em>Livros</em> para gerenciar obras (inclusive o status{" "}
          <em>Proposta editorial</em>, que bloqueia links de compra) e{" "}
          <em>Coautoria</em> para editar as seis partes, estrutura sugerida de capítulo
          e fluxo do livro coletivo <em>Conexão que Muda Vidas</em>. Em{" "}
          <em>ELA — Vol. 2</em>, preserve <code>{`{"parceiro":"11972"}`}</code>.
        </li>
        <li>
          <strong className="text-ink">
            Mentorias por livro e trilhas gerais:
          </strong>{" "}
          em <em>Mentorias</em>, escolha entre <em>Vinculada a um livro</em> (livro
          obrigatório) ou <em>Trilha geral de desenvolvimento</em> (sem livro). Campos
          em branco ficam ocultos no site público.
        </li>
        <li>
          <strong className="text-ink">
            Encontros, ações sociais e moderação de empreendedorismo:
          </strong>{" "}
          em <em>Eventos</em> e <em>Ações sociais</em>, publique apenas dados reais e
          confirmados. Em <em>Empreendedorismo</em> (admin), uma oportunidade só aparece
          ao público com moderação <em>Aprovada</em> e marcada como <em>Publicada</em>.
        </li>
        <li>
          <strong className="text-ink">
            Parceiros, interessados, plano estratégico e auditoria (admin):
          </strong>{" "}
          em <em>Interessados e contatos</em>, filtre por busca, categoria ou situação e
          exporte CSV protegido. Só cadastre instituições em <em>Parceiros</em> após
          confirmação formal. O <em>Plano estratégico</em> guarda o roteiro interno de 6
          meses e <em>Auditoria</em> exibe as 100 últimas alterações administrativas.
        </li>
      </ol>
    </article>
  );
}
