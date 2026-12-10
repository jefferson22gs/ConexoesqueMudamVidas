# Guia Curto do Painel Administrativo — Conexões que Mudam Vidas

Este guia foi escrito para facilitar o uso diário do painel `/admin` sem exigir conhecimento técnico.

## Acesso
1. Abra `https://SEU-DOMINIO/admin/login` (ou `http://localhost:3000/admin/login` na prévia local).
2. Informe o e-mail e a senha provisionados para sua conta administrativa.
3. Clique em **Sair** no canto superior direito sempre que encerrar o uso em um computador compartilhado.

## Tarefas mais frequentes

### 1. Trocar nome da marca, assinatura, WhatsApp ou redes sociais
- Menu **Identidade e canais** (`/admin/identidade`).
- Para ativar o botão de WhatsApp no site, preencha o número em formato internacional sem espaços (exemplo: `5511999999999`). Se deixar em branco, o botão de WhatsApp desaparece automaticamente sem deixar links quebrados.
- Clique em **Salvar identidade**.

### 2. Editar textos das páginas (Home, Sobre, Parcerias, Consultas e demais frentes)
- Menu **Textos e seções** (`/admin/conteudos`).
- Localize o bloco desejado, ajuste o título, subtítulo ou parágrafos e clique em **Salvar bloco**.
- Para esconder temporariamente uma seção sem perder o texto, desmarque **Visível** e salve.

### 3. Gerenciar livros e links de compra
- Menu **Livros** (`/admin/livros`).
- A opção **Publicado no site** decide se o livro aparece para visitantes. Deixe desmarcada enquanto a obra estiver em preparação.
- Use **Prévia protegida** para visualizar um rascunho antes de publicar (o link exige seu login administrativo e expira automaticamente).
- Em **ELA — Infinito Movimento — Volume 2**, mantenha `{"parceiro":"11972"}` no campo de parâmetros comerciais obrigatórios para preservar a identificação de parceiro da Literare.
- Use **Notas internas privadas** para lembretes da equipe — nada escrito ali aparece para visitantes.

### 4. Cadastrar ou publicar a mentoria de um livro
- Menu **Mentorias** (`/admin/mentorias`).
- Selecione o **Livro vinculado** (obrigatório).
- Preencha apenas as informações já confirmadas (público, formato, duração, valores, condições). Campos em branco ficam ocultos no site público.
- Marque **Publicada no site** quando desejar ativar a página própria daquela mentoria.

### 5. Publicar encontros para mulheres e eventos para casais
- Menu **Eventos e convidados** (`/admin/eventos`).
- Preencha **Organização** e **Convidados** em campos separados (importante nos eventos para casais com casal parceiro).
- Escolha **Captação de interesse** (`Tenho interesse`) quando ainda não houver link externo de inscrição, ou **Inscrição externa** (`Inscrever-se`) quando houver URL `https://` oficial.
- Após a data do evento ou ao mudar o status para **Encerrado**, o site remove automaticamente o convite de inscrição.

### 6. Acompanhar contatos recebidos
- Menu **Contatos recebidos** (`/admin/contatos`).
- Filtre por situação (`Novo`, `Em conversa`, `Concluído`), assunto, livro, mentoria ou projeto.
- Atualize a situação e registre anotações internas de atendimento.
- Use **Exportar CSV protegido** para baixar os contatos em planilha.
