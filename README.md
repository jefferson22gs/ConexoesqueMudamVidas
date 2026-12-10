# Conexões que Mudam Vidas — Site Institucional, Landing Pages por Livro e Painel Administrativo

Site editorial e institucional criado para reunir as iniciativas de **Simone Rodrigues** sob a marca de trabalho **Conexões que Mudam Vidas**, com identidade visual clara em **bege, dourado e preto pontual**, landing page dedicada por livro vinculada à respectiva mentoria, páginas próprias para **Mentorias, Palestras, Eventos (mulheres e casais), Parcerias, Consultas, Coautoria e Projetos**, formulário acessível com proteção anti-spam/idempotência e painel administrativo protegido em `/admin`.

---

## 1. Prévia Local vs. Publicação em Produção

- **Prévia local (sem credenciais externas):** roda imediatamente com `npm run dev` utilizando apenas os conteúdos públicos confirmados (`src/lib/content/approved-seed.ts`). Sem Supabase configurado, os formulários **não exibem sucesso fictício** — validam os campos normalmente e retornam HTTP `503` explicando que a persistência ainda será ativada.
- **Produção (com Supabase + Vercel + domínio real):** conecta persistência real em PostgreSQL com RLS, autenticação de administradores em `/admin`, upload de mídia no Supabase Storage, aviso opcional por e-mail via Resend e domínio definitivo com HTTPS.

---

## 2. Como Iniciar Localmente

Requisitos: **Node.js 22+** e **npm**.

```bash
npm install
npm run dev
```

Abra `http://localhost:3000` no navegador.

> As fontes **Cormorant Garamond** e **Manrope** estão auto-hospedadas em `src/fonts/` junto com suas licenças (`OFL-CormorantGaramond.txt` e `OFL-Manrope.txt`), permitindo desenvolvimento e build 100% funcionais mesmo em redes com restrição de saída.

### Scripts disponíveis

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Inicia o servidor local Next.js 16 em `http://localhost:3000` |
| `npm run typecheck` | Executa checagem estrita de tipos (`tsc --noEmit`) |
| `npm run lint` | Executa ESLint (`eslint .`) |
| `npm test` | Executa a suíte automatizada (inclui testes reais de SQL + RLS no `@electric-sql/pglite`) |
| `npm run build` | Gera build de produção do Next.js 16 |
| `npm run seed` | Popula conteúdo inicial aprovado + rascunhos privados no Supabase (idempotente) |
| `npm run smoke` | Executa verificação de rotas, responsividade (`360px` a `1440px`), links externos e capturas via Playwright |

---

## 3. Como Configurar o Supabase e Aplicar Migrations

1. Crie um projeto no [Supabase](https://supabase.com/).
2. Copie `.env.example` para `.env.local` e preencha:
   - `NEXT_PUBLIC_SITE_URL` (`http://localhost:3000` localmente ou o domínio real em produção, sem barra final)
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (chave publicável / anon — nunca coloque a chave secreta nesta variável)
   - `SUPABASE_SECRET_KEY` (somente servidor — nunca use prefixo `NEXT_PUBLIC_`)
3. Aplique as migrations versionadas no SQL Editor do Supabase (ou via Supabase CLI `supabase db push`), nesta ordem:
   - `supabase/migrations/202612100001_initial_schema.sql`
   - `supabase/migrations/202612100002_storage_policies.sql`

### Controle de acesso implementado (RLS)
- Visitantes (`anon`) e usuários autenticados comuns (`authenticated`) leem apenas conteúdo publicado (`is_published = true AND is_archived = false`) e mídia marcada como pública (`bucket = 'public-media'`).
- Contatos (`inquiries`), notas internas (`editorial_notes`), lista de administradores (`admin_users`), rascunhos e mídia privada (`private-media`) ficam inacessíveis ao público e a usuários autenticados comuns.
- Inserções públicas de contato passam obrigatoriamente por `POST /api/inquiries`, que aplica validação Zod, honeypot, proteção de origem (CSRF), controle de frequência distribuído (`inquiry_rate_limits`), validação de relação livro/mentoria e idempotência por `submission_token`.

---

## 4. Como Provisionar o Primeiro Administrador e Rodar o Seed

Não há cadastro público de administradores nem senha fixa no código.

1. No painel do Supabase, acesse **Authentication → Users → Add user** e crie o usuário da cliente com e-mail e senha forte (confirmado).
2. Defina temporariamente em `.env.local` (ou na linha de comando):
   ```bash
   INITIAL_ADMIN_EMAIL=email-da-cliente@exemplo.com
   ```
3. Execute:
   ```bash
   npm run seed
   ```
   O script popula as tabelas de forma idempotente (separando dados públicos aprovados dos rascunhos privados e notas internas) e registra o usuário informado em `public.admin_users` com papel `owner`.
4. Acesse `/admin/login` para entrar no painel.

---

## 5. Como Editar Conteúdo e Receber Contatos

- Consulte o guia prático em [docs/GUIA-PAINEL.md](docs/GUIA-PAINEL.md) ou a aba **Guia rápido** (`/admin/guia`) dentro do próprio painel.
- Ao publicar ou alterar um livro, mentoria, evento, projeto, seção ou configuração de identidade no `/admin`, as rotas públicas e o `/sitemap.xml` são revalidados automaticamente.
- Os contatos chegam em `/admin/contatos` com categoria, livro/mentoria/projeto relacionado, origem, CTA, UTMs sem PII, situação (`Novo`, `Em conversa`, `Concluído`), notas internas e exportação CSV protegida contra fórmulas.

---

## 6. Como Configurar Avisos por E-mail (Resend — Opcional)

1. Crie uma conta no [Resend](https://resend.com/) e valide o domínio remetente.
2. Configure em `.env.local` (e nas variáveis da Vercel):
   - `RESEND_API_KEY`
   - `EMAIL_FROM` (ex.: `Conexões que Mudam Vidas <contato@seudominio.com.br>`)
   - `CONTACT_NOTIFICATION_EMAIL` (e-mail de destino da equipe)
3. Sem estas variáveis, ou em caso de falha temporária do Resend, o contato **continua sendo salvo normalmente no banco** e fica disponível no painel `/admin/contatos` (com `email_notification_status = 'not_configured'` ou `'failed'`).

---

## 7. Como Publicar na Vercel e Configurar Domínio Real

1. Envie o repositório para o GitHub.
2. Importe o repositório na [Vercel](https://vercel.com/).
3. Configure em **Project Settings → Environment Variables** todas as variáveis de `.env.example` com os valores reais de produção.
4. Em **Settings → Domains**, adicione o domínio próprio escolhido pela cliente (sem comprar ou assumir domínio antes da validação final).
5. No **Registro.br** ou **Cloudflare DNS**, crie os registros `A` / `CNAME` indicados pela Vercel (no Cloudflare, aguarde a emissão do certificado SSL e mantenha `NEXT_PUBLIC_SITE_URL=https://seudominio.com.br`).
6. No Supabase (**Authentication → URL Configuration**), atualize **Site URL** e **Redirect URLs** para o domínio real.

---

## 8. Pendências Concretas para Lançamento (Aguardando Cliente)

- [ ] **Validação do nome definitivo da marca** (*Conexões que Mudam Vidas*, singular/plural) e escolha/registro do **domínio oficial**.
- [ ] **Retrato autorizado e biografia aprovada** de Simone Rodrigues para a página `/sobre` e eventual destaque na Home.
- [ ] **Contatos e redes sociais oficiais:** número internacional de WhatsApp, e-mail público e links oficiais de Instagram/YouTube/LinkedIn (configuráveis em `/admin/identidade`).
- [ ] **Inquebráveis:** arquivo isolado da capa oficial em alta resolução (não recriada artificialmente), ficha editorial completa, créditos definitivos e eventual link comercial.
- [ ] **Novo livro de coautoria organizado por Simone:** definição de título oficial, diretrizes, condições e capa (mantido em rascunho privado no seed).
- [ ] **Mentorias por livro:** nome comercial, método, formato, duração, valores e condições de cada obra (atualmente em captação preliminar de interesse ligada ao `book_id`).
- [ ] **Escopo detalhado das abas Parcerias e Consultas:** atualmente publicadas com texto institucional neutro editável pelo `/admin` e formulário de interesse.
- [ ] **Temas confirmados de palestras** (editáveis em `/admin/palestras`).
- [ ] **Agenda real de eventos** (datas, locais, formato) e **dados aprovados do casal convidado** para os eventos de casais.
- [ ] **Credenciais de produção:** criação do projeto Supabase, aplicação das migrations, provisionamento do usuário admin e configuração opcional do Resend.
