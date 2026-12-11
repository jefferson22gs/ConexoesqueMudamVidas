# Relatório de QA — Plataforma Institucional Premium 2.0

Registro factual do que foi executado e verificado localmente nesta entrega, separado com transparência do que depende de credenciais externas de produção.

---

## 1. Validações Executadas e Resultados

### 1.1 Tipagem, Lint e Build de Produção
- `npx next typegen` — geração de tipos de rotas Next.js 16 sem erros.
- `npm run typecheck` (`tsc --noEmit`) — **0 erros**.
- `npm run lint` (`eslint .`) — **0 erros e 0 warnings**.
- `npm run build` (`next build`) — build de produção concluído com sucesso, gerando todas as rotas estáticas, SSG (`/pilares/[slug]`), dinâmicas e rotas de API.

### 1.2 Suíte Automatizada (`npm test`) — 23/23 testes passando
Executada com `node --experimental-strip-types --test "tests/*.test.ts"`:
- **Banco real em PGlite (`tests/rls-and-schema.test.ts`):** aplica em ordem todas as migrations SQL (excluindo Storage) e valida:
  - Visitante `anon` lê apenas conteúdo publicado (`is_published = true AND is_archived = false`), não lê contatos, rascunhos, notas internas, `roadmap_milestones` em rascunho, `partners` não confirmados, `opportunities` não aprovadas nem `audit_logs`.
  - Usuário autenticado comum não lê contatos nem rascunhos e não consegue alterar dados.
  - Papel `editor` lê e edita pilares e livros e grava seu próprio registro em `audit_logs`, mas **não** lê `inquiries` nem `audit_logs`.
  - Papel `admin`/`owner` edita, publica/despublica livros, acompanha contatos e consulta `audit_logs`.
  - Integridade relacional 2.0: mentorias `livro` exigem `book_id`; mentorias `geral` proíbem `book_id`; livro com status `proposto` rejeita `purchase_url`; trigger `validate_inquiry_relations()` rejeita vínculo incorreto entre `book_id` e `mentorship_id`.
- **Serviço de contatos (`tests/inquiries-service.test.ts`):**
  - Sem persistência configurada retorna **HTTP `503`** honesto (sem falso sucesso).
  - Idempotência por `submissionToken` evita duplicação e reenvio de e-mail.
  - Falha no envio de e-mail preserva o contato salvo sem duplicar.
  - Rejeição de contato sem canal, mentoria de livro sem `book_id`, vínculo cruzado livro/geral e rate limit.
- **Conteúdo e regras da Plataforma 2.0 (`tests/platform-content.test.ts`):**
  - Marca singular (`Conexão que Muda Vidas`), assinatura oficial, ausência de termos jurídicos ou comerciais inventados no seed público.
  - 6 pilares, 5 frentes em `planejamento`, livro coletivo `conexao-que-muda-vidas` em `proposto` sem `purchase_url`.
  - Mapeamento `resolveContactCategory` (`?assunto=...`) com fallback seguro para `geral`.
- **Eventos, PWA e URLs (`tests/events-and-pwa.test.ts` e `tests/urls-and-channels.test.ts`):**
  - Eventos sem data confirmada não geram agenda falsa; eventos encerrados removem CTA de inscrição.
  - `public/sw.js` v3 nunca armazena `/admin`, `/api`, `/auth`, prévias (`preview=`, `token=`), mutações ou respostas `private`/`no-store`/`Set-Cookie`; `skipWaiting` acionado apenas via `SKIP_WAITING`.
  - `manifest.ts` declara ícones `any` + `maskable`, screenshots `wide`/`narrow` e shortcuts atualizados (`/pilares`, `/livros`, `/encontros`, `/contato?assunto=participar`), com 100% dos arquivos presentes em `public/`.
  - Preservação obrigatória de `parceiro=11972` na URL da Literare Books mesmo com UTMs, sanitização de URLs, proteção contra injeção de fórmulas em CSV, descarte de PII em UTM e verificação HMAC de prévia protegida.

### 1.3 Smoke End-to-End + PWA em Produção Local (`SMOKE_PWA=1 npm run smoke`)
Executado em Chromium real (Playwright) contra `next start` em modo de produção:
- **Todas as 26 rotas** (25 públicas + `/admin/login`) retornando HTTP `200`, sem erros de console/página e **zero** ocorrências da marca no plural no texto renderizado.
- **9 viewports** (`320x640`, `360x800`, `390x844`, `844x390`, `768x1024`, `1024x768`, `1280x800`, `1440x900`, `1920x1080`): zero rolagem horizontal e zero controles interativos ultrapassando a viewport.
- **Redirects permanentes `308`:** `/eventos` → `/encontros` e `/consultas` → `/pilares/direito-e-cidadania`.
- **Acessibilidade de navegação:**
  - Dropdown desktop em `1280px`: abre no clique (`aria-expanded="true"`), fecha com `Escape` (`aria-expanded="false"`) e devolve foco ao botão gatilho.
  - Drawer mobile em `390px`: abre via `<dialog>`, contém os grupos principais e fecha com `Escape`.
- **Regras de negócio visíveis:**
  - `/livros/da-dor-a-sua-maior-forca` mantém link oficial da Amazon (`B0FK2YPK3Y`).
  - `/livros/ela-infinito-movimento-volume-2` mantém `parceiro=11972` na Literare Books.
  - `/livros/conexao-que-muda-vidas` não exibe botão de compra e direciona para `/coautoria`.
  - `/contato?assunto=parceria` pré-seleciona `parceria` no campo de assunto.
  - `POST /api/inquiries` sem Supabase retorna HTTP `503`.
  - Rascunho privado (`/livros/novo-projeto-coautoria-simone`) retorna HTTP `404` e não aparece em `/sitemap.xml`.
- **PWA real (perfil persistente Chromium + CDP):**
  - Manifest válido e 100% dos ícones e screenshots com HTTP `200`.
  - Service Worker v3 ativo e controlando a página.
  - **0 erros de instalabilidade** reportados por `Page.getInstallabilityErrors` (CDP).
  - Modo offline real: recarga de `/livros` servida do cache; navegação para rota não visitada (`/coautoria`) entrega `/offline`.
  - **0 entradas** de `/admin`, `/api` ou `/auth` nos caches do navegador.

### 1.4 Varredura de Código e Revisão Visual
- Varredura recursiva de `Conex(õ|o)es que Mudam` em `src`, `scripts`, `tests`, `docs`, `README.md` e `public/sw.js`: **0 ocorrências**.
- Inspeção visual dos screenshots atualizados em `docs/screenshots/` (mobile `390px`, tablet `1024px`, desktop `1280px`, desktop `1920px` e página de livro em `390px`).

---

## 2. O que Depende de Credenciais e Ambiente Externo (Ainda Não Executado)

Os itens abaixo exigem projeto Supabase ativo, conta Resend configurada e/ou domínio definitivo em produção:

1. **Aplicação real das 3 migrations no projeto Supabase remoto** e execução de `npm run seed` com `INITIAL_ADMIN_EMAIL`.
2. **Fluxo interativo completo de login em `/admin/login`**, edição/publicação de registros no banco real, alternância de sessão entre `owner`/`admin` e `editor`, download de CSV real e upload de mídia nos buckets `public-media`/`private-media` do Supabase Storage.
3. **Persistência ponta a ponta de formulários em produção** (`POST /api/inquiries` retornando HTTP `201`) e **entrega real de e-mail via Resend** (incluindo verificação SPF/DKIM do domínio remetente).
4. **Validação de domínio definitivo com HTTPS, DNS (Cloudflare/Registro.br) e `<link rel="canonical">`** após definir `NEXT_PUBLIC_SITE_URL` na Vercel.
5. **Instalação física do PWA em aparelhos reais** (Android Chrome, iOS Safari "Adicionar à Tela de Início", iPadOS e Windows/macOS desktop) sobre HTTPS de produção.
