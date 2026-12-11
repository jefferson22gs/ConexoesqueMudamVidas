# Guia do Painel Administrativo 2.0 — Conexão que Muda Vidas

Este guia orienta o uso diário do painel `/admin` da plataforma institucional **Conexão que Muda Vidas** sem exigir conhecimento técnico.

## Acesso e papéis de segurança
1. Acesse `https://SEU-DOMINIO/admin/login` (ou `http://localhost:3000/admin/login` na prévia local).
2. Não existe cadastro público de administradores. Toda conta precisa estar provisionada no Supabase Auth e vinculada na tabela `admin_users`.
3. Papéis disponíveis:
   - **Admin principal (`owner`) e Administrador (`admin`)**: acesso total ao painel, incluindo Identidade e canais, Empreendedorismo (moderação), Parceiros, Interessados e contatos (incluindo exportação CSV), Plano estratégico e Auditoria.
   - **Editor de conteúdo (`editor`)**: pode editar Textos e seções, Pilares, Frentes, Livros, Mentorias, Coautoria, Projetos, Eventos, Palestras, Ações sociais e Biblioteca de mídias. Não tem acesso a dados pessoais de contatos, configurações da marca, parceiros, plano estratégico ou logs de auditoria (bloqueado no menu, nas páginas e no banco via RLS).
4. Clique em **Sair** no topo direito ao encerrar o uso em dispositivos compartilhados.

## Áreas do painel

### 1. Visão geral (`/admin`)
Exibe os **indicadores apuráveis** com base exclusivamente em registros reais do banco (contatos novos, eventos realizados, parceiros confirmados e ações sociais concluídas), os contatos recentes (apenas para `owner`/`admin`) e as notas internas privadas.

### 2. Identidade e manifesto (`/admin/identidade`) — *somente owner/admin*
Configura nome da marca, assinatura (`Idealização Simone Rodrigues`), slogan oficial, e-mail público, WhatsApp em formato internacional sem espaços (ex.: `5511999999999` — deixar vazio oculta o botão), redes sociais e SEO padrão.

### 3. Textos e seções (`/admin/conteudos`)
Edita títulos, subtítulos, parágrafos, **botão principal e botão secundário** (CTA primário e secundário), imagens e visibilidade das seções de Início, Sobre (Missão, Visão, Valores, biografia e foto da idealizadora), Pilares, Literatura, Mentorias, Palestras, Encontros, Empreendedorismo, Ações sociais, Coautoria e Seja parceiro. Os blocos são exibidos com nomes legíveis e preservam automaticamente campos não presentes em formulários reduzidos (como `/admin/palestras` e `/admin/coautoria`).
- **Para trocar uma foto:** envie a nova imagem em **Mídias** (`/admin/midia`), copie a URL pública gerada e cole no campo **Imagem** do bloco desejado (sempre preenchendo um texto alternativo descritivo).

### 4. Pilares (`/admin/pilares`) e Frentes (`/admin/frentes`)
Gerencia os seis pilares institucionais (incluindo ícones discretos e avisos de escopo como educação cidadã sem consultoria jurídica) e as cinco frentes do movimento com status transparente (`ideia`, `planejamento`, `aberto`, `em_andamento`, `concluido`, `arquivado`).

### 5. Livros (`/admin/livros`) e Coautoria (`/admin/coautoria`)
- O campo **Publicado no site** controla a visibilidade pública; o **Status editorial** distingue obras disponíveis, apresentações editoriais, obras em preparação e a **Proposta editorial** do livro coletivo (`proposto`, que nunca permite link comercial de compra).
- Em **ELA — Infinito Movimento — Volume 2**, mantenha `{"parceiro":"11972"}` nos parâmetros comerciais obrigatórios.
- Em **Coautoria** (`/admin/coautoria`), edite as seis partes propostas do livro coletivo *Conexão que Muda Vidas*, a estrutura sugerida de capítulo e o fluxo de manifestação de interesse, com atalho direto para os interessados em coautoria.

### 6. Mentorias (`/admin/mentorias`)
Suporta dois formatos validados automaticamente:
- **Vinculada a um livro**: exige seleção de um livro associado.
- **Trilha geral de desenvolvimento**: não vinculada a um livro, com área temática opcional (`pessoal`, `profissional`, `empreendedorismo`, `posicionamento`, `autoconhecimento`).
Campos em branco (valores, duração, formato, condições) permanecem ocultos na página pública.

### 7. Projetos (`/admin/projetos`), Encontros/Eventos (`/admin/eventos`) e Palestras (`/admin/palestras`)
- **Projetos** podem ser vinculados a um pilar e a uma frente, com localidade, responsável confirmado e status editorial claro.
- **Eventos** permitem classificar tipo, público, organização e convidados separadamente. Publique apenas eventos com dados verificados; eventos encerrados ou vencidos removem automaticamente o botão de inscrição.
- Use **Prévia protegida** para revisar rascunhos antes de publicar.

### 8. Empreendedorismo — moderação (`/admin/oportunidades`) — *somente owner/admin*
Indicações de pequenos negócios, feiras e colaborações entram primeiro pelo formulário em **Contatos** (`empreendedorismo`). Para exibir um item em `/empreendedorismo`, cadastre-o aqui, marque **Moderação = Aprovada** e **Publicada**.

### 9. Ações sociais (`/admin/acoes-sociais`)
Cadastre objetivo, público, local, estágio e formas reais de participação. Preencha **Parceiros confirmados** e **Resultados documentados** apenas com informações verificadas.

### 10. Parceiros (`/admin/parceiros`) — *somente owner/admin*
Na área pública **Seja parceiro** (`/parcerias`, com atalho `/seja-parceiro`), visitantes escolhem entre três caminhos distintos: **Parceria institucional**, **Patrocínio ou apoio** (pré-seleciona `patrocinio` via `/parcerias?tipo=patrocinio`) e **Colaboração voluntária** (direcionada para `/contato?assunto=voluntariado`). Use o atalho **Ver funil de leads de parceria** para conduzir conversas em `/admin/contatos?category=parceria` (`Novo` → `Em conversa` → `Proposta enviada` → `Confirmado` → `Encerrado`). Cadastre uma instituição em `/admin/parceiros` somente após acordo formal, marcando **Parceria formalmente confirmada** e **Publicado**.

### 11. Interessados e contatos (`/admin/contatos`) — *somente owner/admin*
Filtre por busca textual (nome, e-mail ou organização), situação, categoria, livro, mentoria ou projeto. Registre anotações internas privadas e use **Exportar CSV protegido** (com neutralização contra injeção de fórmulas em planilhas).

### 12. Plano estratégico (`/admin/plano`) e Auditoria (`/admin/auditoria`) — *somente owner/admin*
- **Plano estratégico**: mantém o roteiro sugerido de 6 meses como rascunho interno editável; nenhum marco em `rascunho` pode ser liberado publicamente.
- **Auditoria**: lista somente leitura das 100 alterações mais recentes realizadas por administradores e editores, sem expor dados pessoais de visitantes.
