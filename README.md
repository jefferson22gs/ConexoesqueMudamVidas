# Conexão que Muda Vidas — Plataforma Institucional Premium 2.0

> *"Conectando histórias, despertando talentos e transformando vidas."* — Idealização **Simone Rodrigues**.

Plataforma institucional e operacional construída em **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Supabase (PostgreSQL + Auth + Storage + RLS)** e **PWA adaptativo**, combinando duas dimensões complementares:

- **Literatura e histórias:** livros referenciados, proposta editorial do livro coletivo *Conexão que Muda Vidas*, coautoria e mentorias vinculadas a cada obra.
- **Movimento de impacto:** seis pilares institucionais, cinco frentes de atuação, encontros, palestras, rede moderada de empreendedorismo, ações sociais e parcerias.

---

## 1. Prévia Local vs. Produção

- **Prévia local (sem credenciais externas):** roda imediatamente com `npm run dev`, lendo exclusivamente o catálogo público aprovado em `src/lib/content/approved-seed.ts`. Sem banco configurado, todos os formulários validam os campos normalmente e retornam **HTTP `503`** com mensagem transparente — nunca simulam sucesso nem gravam contatos em `localStorage`. O `/admin` informa que a autenticação depende da conexão com o Supabase.
- **Produção (Supabase + Vercel + Resend + domínio real):** habilita persistência em PostgreSQL com RLS estrito, painel multiárea com papéis (`owner`, `admin`, `editor`), auditoria de alterações, upload de mídia no Supabase Storage, aviso opcional por e-mail e `canonical` automático quando `NEXT_PUBLIC_SITE_URL` está definido.

---

## 2. Como Rodar Localmente

Requisitos: **Node.js 22+** e **npm**.

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

> As fontes **Cormorant Garamond** e **Manrope** estão auto-hospedadas em `src/fonts/` com suas respectivas licenças OFL, permitindo build e execução sem depender de CDN externa de fontes.

### Scripts disponíveis

| Comando | Finalidade |
| --- | --- |
| `npm run dev` | Inicia o servidor local Next.js 16 em `http://localhost:3000` |
| `npm run typecheck` | Checagem estrita de tipos (`tsc --noEmit`) |
| `npm run lint` | Análise estática com ESLint (`eslint .`) |
| `npm test` | Suíte automatizada (inclui migrations + RLS + triggers reais em `@electric-sql/pglite`) |
| `npm run build` | Build de produção Next.js 16 |
| `npm run seed` | Popula conteúdo aprovado + rascunhos privados no Supabase (idempotente) |
| `npm run pwa:assets` | Gera ícones padrão/maskable, apple-touch-icon, splash screens iOS e screenshots do manifest |
| `npm run smoke` | Valida todas as rotas, redirects `308`, 9 viewports (`320px`–`1920px`), teclado e links externos (`SMOKE_PWA=1` ativa instalabilidade CDP + teste offline real) |

---

## 3. Arquitetura de Rotas

### Área pública
- `/` — Home institucional em 12 blocos (hero, manifesto, dois universos, 6 pilares, livros e mentorias, 5 frentes, oportunidades de conexão, agenda/ações, parcerias, CTA final e rodapé).
- `/sobre` — História, propósito, missão, visão, 7 valores e seção da idealizadora (`#idealizadora`).
- `/pilares` e `/pilares/[slug]` — Os 6 pilares (*Direito e cidadania*, *Conexões*, *Empreendedorismo*, *Empoderamento*, *Crescimento pessoal*, *Transformação social*) ligados a projetos, eventos e ações sociais.
- `/literatura` — Visão editorial e entrada para catálogo, coautoria e mentorias.
- `/livros` e `/livros/[slug]` — Catálogo com os 3 livros referenciados + livro coletivo proposto (`conexao-que-muda-vidas`), preservando créditos e `parceiro=11972` na Literare Books.
- `/mentorias` e `/mentorias/[slug]` — Mentorias vinculadas a cada livro e trilhas de desenvolvimento humano em estruturação.
- `/encontros` e `/eventos/[slug]` — Conceito, formatos e agenda exclusivamente de eventos confirmados.
- `/palestras` — Canal para propor palestras.
- `/empreendedorismo` — Rede e vitrine moderada (exibe apenas itens com `moderation_status = 'aprovada'` e `is_published = true`).
- `/acoes-sociais` — Campanhas solidárias, educação cidadã e voluntariado.
- `/coautoria` — Proposta editorial do livro coletivo *Conexão que Muda Vidas* (6 partes, estrutura sugerida de capítulo e fluxo de 4 etapas).
- `/projetos` e `/projetos/[slug]` — As 5 frentes e projetos publicados com status transparente.
- `/parcerias` — Apresentação institucional, possibilidades de colaboração e parceiros formalmente confirmados.
- `/contato` — Formulário contextualizado (`?assunto=participar|parceria|iniciativa|palestra|coautoria|voluntariado|empreendedorismo|encontro|mentoria|livro`).
- `/privacidade` — Política de privacidade aderente à LGPD e ao tratamento real de dados.
- `/offline` — Fallback honesto do PWA para páginas não visitadas sem conexão.

### Redirects permanentes (`HTTP 308`)
- `/eventos` → `/encontros` (preservando `/eventos/[slug]`)
- `/consultas` → `/pilares/direito-e-cidadania`

### Painel administrativo (`/admin`, `noindex`)
`/admin`, `/admin/identidade`, `/admin/conteudos`, `/admin/pilares`, `/admin/frentes`, `/admin/livros`, `/admin/mentorias`, `/admin/coautoria`, `/admin/projetos`, `/admin/eventos`, `/admin/palestras`, `/admin/oportunidades`, `/admin/acoes-sociais`, `/admin/parceiros`, `/admin/contatos`, `/admin/plano`, `/admin/midia`, `/admin/auditoria`, `/admin/guia` e `/admin/previa/[tipo]/[id]`.

---

## 4. Modelo de Dados e Papéis de Acesso (Supabase)

### Tabelas principais
`site_settings`, `content_sections`, `pillars`, `program_areas`, `books`, `mentorships`, `projects`, `events`, `social_actions`, `opportunities`, `partners`, `roadmap_milestones`, `inquiries`, `inquiry_rate_limits`, `media_assets`, `editorial_notes`, `admin_users` e `audit_logs`.

### Papéis e segurança (RLS + Server-Side)
- **Visitante (`anon`) / usuário comum (`authenticated`):** leitura restrita a registros publicados e não arquivados (e `is_confirmed = true` em `partners`, `moderation_status = 'aprovada'` em `opportunities`, `is_public = true AND status <> 'rascunho'` em `roadmap_milestones`). Sem acesso a `inquiries`, `editorial_notes`, `admin_users`, `audit_logs`, rascunhos ou `private-media`.
- **Editor (`editor`):** gerencia conteúdo editorial (`content_sections`, `pillars`, `program_areas`, `books`, `mentorships`, `projects`, `events`, `social_actions`, `media_assets`, `editorial_notes`) e grava seus próprios eventos em `audit_logs`. **Bloqueado** no menu, nas rotas e no RLS para `inquiries`, `site_settings`, `opportunities`, `partners`, `roadmap_milestones`, `audit_logs` (leitura) e exportação CSV.
- **Administrador (`admin`) e Admin principal (`owner`):** acesso integral ao painel, moderação, parceiros, funil de contatos, exportação CSV protegida contra fórmulas e auditoria.
- **Inserção pública de contatos:** exclusivamente via `POST /api/inquiries` (validação Zod, honeypot, proteção CSRF por origem, rate limit com hash sem IP em texto puro, validação cruzada `book_id`/`mentorship_id` e idempotência por `submission_token`).

---

## 5. Como Configurar o Supabase e Aplicar Migrations

1. Crie um projeto no [Supabase](https://supabase.com/).
2. Copie `.env.example` para `.env.local` e preencha `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` e `SUPABASE_SECRET_KEY`.
3. Aplique as migrations no **SQL Editor** do Supabase (ou via CLI), **exatamente nesta ordem**:
   1. `supabase/migrations/202612100001_initial_schema.sql`
   2. `supabase/migrations/202612100002_storage_policies.sql`
   3. `supabase/migrations/202612110001_plataforma_2_0.sql`
4. Verifique no painel **Storage** que os buckets `public-media` (público) e `private-media` (privado) foram criados pela migration 2.

---

## 6. Provisionamento do Primeiro Administrador (`owner`) e Seed

Não existe cadastro público de administradores nem senha fixa no código.

1. Em **Supabase → Authentication → Users → Add user**, crie a conta inicial com e-mail e senha forte (confirmada).
2. Defina `INITIAL_ADMIN_EMAIL=email-da-idealizadora@exemplo.com` no ambiente local e execute:
   ```bash
   npm run seed
   ```
   O script é idempotente: popula o conteúdo aprovado, os rascunhos privados (incluindo o plano estratégico interno de 6 meses) e vincula o usuário em `public.admin_users` com papel `owner`.
3. Para adicionar um editor futuramente, crie a conta no Supabase Auth e insira a linha correspondente em `public.admin_users` com `role = 'editor'`.

---

## 7. E-mail Transacional (Resend — Opcional)

1. Valide o domínio remetente no [Resend](https://resend.com/).
2. Configure `RESEND_API_KEY`, `EMAIL_FROM` e `CONTACT_NOTIFICATION_EMAIL` nas variáveis server-side.
3. A notificação ocorre somente **após** a persistência confirmada no banco; em falha do provedor, o registro permanece íntegro e visível em `/admin/contatos`.

---

## 8. GitHub, Vercel e Domínio (Cloudflare / Registro.br)

1. Mantenha o repositório sincronizado no GitHub (`main`).
2. Na **Vercel → Project Settings → Environment Variables**, configure as variáveis listadas em `.env.example` (nunca use `NEXT_PUBLIC_` para `SUPABASE_SECRET_KEY` ou `RESEND_API_KEY`).
3. Deixe `NEXT_PUBLIC_SITE_URL` vazio até o domínio definitivo estar apontado — assim nenhuma página emite `<link rel="canonical">` apontando para URL provisória.
4. Após configurar o domínio em **Vercel → Settings → Domains** e apontar DNS no **Registro.br** ou **Cloudflare**, defina `NEXT_PUBLIC_SITE_URL=https://seudominio.com.br` na Vercel e atualize **Site URL** e **Redirect URLs** em **Supabase → Authentication → URL Configuration**.

---

## 9. Documentação Complementar

- [docs/GUIA-PAINEL.md](docs/GUIA-PAINEL.md) — Manual de uso do painel `/admin` em linguagem direta.
- [docs/QA-PLATAFORMA-2.0.md](docs/QA-PLATAFORMA-2.0.md) — Registro do que foi testado e do que depende de credenciais externas.
- [docs/PENDENCIAS-CONTEUDO.md](docs/PENDENCIAS-CONTEUDO.md) — Lista consolidada de decisões e materiais aguardando confirmação da Simone Rodrigues.
