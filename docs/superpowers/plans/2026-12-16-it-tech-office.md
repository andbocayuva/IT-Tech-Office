# Escritório de T.I. Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Web app 24/7 com login Google (allowlist), cena isométrica de containers e a Sala de Infraestrutura com 1 especialista (Opus) e 2 subagentes (Haiku).

**Architecture:** Servidor Express/TypeScript serve a API e o frontend Vite+Three.js. Agentes são pastas em `agents/<id>/` com `agent.json` (nome, modelo, skills) e `prompt.md`; um runner único chama a API Anthropic. SQLite guarda cotações, projetos e mensagens.

**Tech Stack:** Node 22, TypeScript, Express, Passport (Google OAuth2), better-sqlite3, Vitest, Vite, Three.js, @anthropic-ai/sdk, Docker Compose.

**Spec:** `docs/superpowers/specs/2026-12-16-it-tech-office-design.md`

## Global Constraints
- Login só para e-mails em `ALLOWED_EMAILS` (vírgula, case-insensitive).
- Segredos só por env: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`, `ANTHROPIC_API_KEY`, `BASE_URL`.
- Modelos: especialista `opus`, subagentes `haiku` (campo `model` em `agent.json`).
- Cotação sempre com `source_url` e `quoted_at`; nunca preço sem fonte.
- Docker com `restart: unless-stopped`.

## Review Focus
- E-mail com maiúsculas/espaços na allowlist ainda autoriza.
- `ALLOWED_EMAILS` vazio nega todos (nunca libera todos).
- Orçamento menor que o menor item: ranking retorna vazio com motivo, sem exceção.
- Cotação sem preço válido (NaN/≤0) é descartada.
- Rota de API sem sessão retorna 401, não HTML de login.

---

### Task 1: Esqueleto + login Google com allowlist
**Files:** Create `package.json`, `tsconfig.json`, `src/server/index.ts`, `src/server/auth.ts`, `src/server/config.ts`, `.env.example`, `.gitignore`; Test `tests/auth.test.ts`
**Interfaces:** Produces `isAllowed(email: string, allowed: string): boolean`; `requireAuth` middleware (401 JSON se sem sessão); `createApp(): Express`; rotas `/auth/google`, `/auth/google/callback`, `/auth/logout`, `GET /api/me`, `GET /healthz`.
- [ ] Testes: `isAllowed("A@x.com"," a@x.com ,b@y.com")===true`; lista vazia → false; `GET /api/me` sem sessão → 401 (supertest); `/healthz` → 200.
- [ ] Rodar (`npx vitest run`) e ver falhar.
- [ ] Implementar `config.ts` (lê env), `auth.ts` (Passport GoogleStrategy; rejeita se `!isAllowed`), `createApp`.
- [ ] Rodar e ver passar; commit.

### Task 2: Docker 24/7
**Files:** Create `Dockerfile`, `docker-compose.yml`, `README.md` (seção "Subir no servidor local")
**Produces:** `docker compose up -d` expõe a porta 3000, volume `./data` para SQLite, healthcheck em `/healthz`, `restart: unless-stopped`.
- [ ] Build multi-stage; `docker compose config` valida sem erro (se Docker indisponível, registrar como não verificado).
- [ ] Documentar criação das credenciais Google OAuth e redirect `BASE_URL/auth/google/callback`.
- [ ] Commit.

### Task 3: Cena isométrica de containers
**Files:** Create `web/index.html`, `web/src/main.ts`, `web/src/scene/office.ts`, `web/src/scene/characters.ts`, `vite.config.ts`; Test `tests/office-layout.test.ts`
**Interfaces:** Produces `buildLayout(rooms: RoomDef[]): ContainerPlacement[]` (puro, testável) e `RoomDef {id:string; name:string; locked:boolean}`; `mountOffice(el: HTMLElement, onSelect:(agentId:string)=>void)`.
- [ ] Teste: `buildLayout` com 4 salas gera posições sem sobreposição e preserva `locked`.
- [ ] Implementar câmera ortográfica isométrica, containers em caixas (Three.js), sala Infraestrutura ativa com 3 personagens (especialista + 2 ajudantes) e demais trancadas; clique em personagem chama `onSelect`.
- [ ] Página de login quando `/api/me` = 401; commit.

### Task 4: Framework de agentes + banco
**Files:** Create `src/server/db.ts`, `src/server/agents/loader.ts`, `src/server/agents/runner.ts`, `agents/infra-specialist/{agent.json,prompt.md}`, `agents/price-researcher/…`, `agents/infra-designer/…`; Test `tests/agents.test.ts`
**Interfaces:** Produces `loadAgents(dir): AgentDef[]` (`{id,name,model,skills:string[],prompt}`); `runAgent(def, messages, deps): Promise<string>` com cliente Anthropic injetável (fake nos testes); tabelas `messages`, `quotes(id,item,price_brl,source_url,quoted_at)`, `projects(id,name,budget_brl,created_at)`; `POST /api/agents/:id/chat`, `GET /api/agents`.
- [ ] Testes: loader lê as 3 pastas e valida modelo (opus/haiku); `runAgent` com cliente fake devolve o texto; chat sem auth → 401.
- [ ] Implementar; skills por função listadas em `agent.json` (preenchidas na Task 7); commit.

### Task 5: Pesquisador de preços
**Files:** Create `src/server/infra/quotes.ts`, `src/server/infra/price-tool.ts`; Test `tests/quotes.test.ts`
**Interfaces:** Produces `saveQuote(db, q: Quote): boolean` (false se preço inválido ou sem `source_url`); `latestQuotes(db, item: string): Quote[]`; `researchPrices(items: string[], deps): Promise<Quote[]>` usando busca web do provedor LLM via o runner do agente haiku.
- [ ] Testes: preço NaN/≤0 e sem fonte descartados; `latestQuotes` ordena por `quoted_at` desc.
- [ ] Implementar; endpoint `POST /api/infra/research`; commit.

### Task 6: Projetista (ranking, 3D, simulação)
**Files:** Create `src/server/infra/ranking.ts`, `src/server/infra/simulate.ts`, `web/src/scene/rack3d.ts`; Test `tests/ranking.test.ts`, `tests/simulate.test.ts`
**Interfaces:** Produces `rankOptions(opts: Option[], budgetBrl: number): {ranked: Scored[]; reason?: string}` onde `Option {model; priceBrl; capacity; watts}` e score = `capacity / priceBrl` entre as que cabem no orçamento; `simulate(plan: Plan): SimResult {loadPct; redundant: boolean; kw: number; btu: number; warnings: string[]}` (N+1: redundante se capacidade restante após perder 1 unidade ≥ carga); `renderRack(scene, plan)`.
- [ ] Testes: orçamento menor que o mais barato → `ranked=[]` e `reason` preenchido; melhor score vence; `simulate` com carga 90% sem sobra → `redundant=false` e aviso; kw→BTU = kw*3412.14.
- [ ] Implementar; endpoint `POST /api/infra/design` (orçamento + itens → ranking + simulação); painel no frontend mostrando rack 3D e resultados; commit.

### Task 7: Skills por função + finalização
**Files:** Modify `agents/*/agent.json`; Create `docs/skills-por-funcao.md`
- [ ] Rodar find-skills para Infraestrutura (redes, servidores, nuvem, energia/refrigeração), pesquisa de preços e modelagem 3D/simulação; registrar escolhidas e descartadas com motivo em `docs/skills-por-funcao.md` e preencher `skills` nos `agent.json`.
- [ ] `npm test` e `npm run build` passam; commit e push.
