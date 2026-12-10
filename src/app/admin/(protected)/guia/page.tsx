export default function AdminGuiaPage() {
  return (
    <article className="space-y-6 rounded-[12px] border border-ink bg-surface p-6 sm:p-8">
      <h1 className="font-editorial text-3xl font-semibold text-ink">
        Guia rápido do painel administrativo
      </h1>
      <p className="text-sm leading-relaxed text-muted">
        Este resumo reúne as tarefas mais comuns do dia a dia em linguagem simples.
      </p>

      <ol className="list-decimal space-y-4 pl-5 text-sm leading-relaxed text-ink-soft">
        <li>
          <strong className="text-ink">Atualizar nome, WhatsApp e redes sociais:</strong>{" "}
          abra <em>Identidade e canais</em>, informe o WhatsApp com DDI e DDD (por
          exemplo, <code>5511999999999</code>) e salve. Se o campo ficar vazio, o botão
          de WhatsApp fica oculto automaticamente.
        </li>
        <li>
          <strong className="text-ink">Editar textos da Home, Parcerias ou Consultas:</strong>{" "}
          abra <em>Textos e seções</em>, localize a página desejada, ajuste título ou
          parágrafos e clique em <em>Salvar bloco</em>. Desmarque <em>Visível</em> para
          ocultar temporariamente uma seção sem apagá-la.
        </li>
        <li>
          <strong className="text-ink">Publicar ou editar um livro:</strong> abra{" "}
          <em>Livros</em>. Enquanto a opção <em>Publicado no site</em> estiver
          desmarcada, o livro permanece em rascunho privado. Use <em>Prévia protegida</em>{" "}
          para conferir o visual antes de publicar. No livro <em>ELA — Vol. 2</em>,
          mantenha <code>{`{"parceiro":"11972"}`}</code> em parâmetros comerciais.
        </li>
        <li>
          <strong className="text-ink">Cadastrar mentoria de um livro:</strong> abra{" "}
          <em>Mentorias</em>, selecione o livro obrigatório correspondente, preencha
          apenas os campos já confirmados (campos vazios não aparecem na página pública)
          e publique quando estiver pronto.
        </li>
        <li>
          <strong className="text-ink">Anunciar eventos de mulheres ou casais:</strong>{" "}
          abra <em>Eventos e convidados</em>, preencha <em>Organização</em> e{" "}
          <em>Convidados</em> separadamente e marque <em>Publicado</em> somente quando
          data e detalhes estiverem confirmados.
        </li>
        <li>
          <strong className="text-ink">Acompanhar contatos recebidos:</strong> abra{" "}
          <em>Contatos recebidos</em>, filtre por assunto ou livro, altere a situação
          entre <em>Novo</em>, <em>Em conversa</em> e <em>Concluído</em>, e use{" "}
          <em>Exportar CSV protegido</em> quando precisar baixar uma planilha.
        </li>
      </ol>
    </article>
  );
}
