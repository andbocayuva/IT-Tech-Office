# Escritório de T.I. — Design (fase 1: base + Sala de Infraestrutura)

## Intenção
Uma equipe de agentes especialistas de T.I. empresarial, apresentada como um escritório de containers visto de cima (estilo The Sims 1). O usuário consulta e comanda os analistas visualmente. Fase 1: base do projeto + primeira sala (Infraestrutura) com 1 especialista e 2 subagentes.

## Metas
- Aplicação web online 24/7 em servidor local (Docker, restart automático).
- Login com Google, restrito a uma lista de e-mails autorizados (compartilhados pelo dono).
- Cena isométrica 2.5D: pátio de containers; 1 sala ativa (Infraestrutura), demais trancadas.
- Arquitetura de agentes modular: cada especialista = pasta com definição (função, modelo, skills permitidas). Skills por função escolhidas com find-skills.
- Especialista de Infraestrutura (modelo Opus) coordena 2 subagentes (Haiku):
  - **Pesquisador de preços**: pesquisa valores de equipamentos na web; guarda cotações com fonte e data.
  - **Projetista**: com orçamento + cotações, ranqueia equipamento/modelo por custo-benefício, gera modelo 3D (Three.js) do rack/topologia e simula o funcionamento (carga, redundância, energia).

## Não-metas (fase 1)
- Outras salas funcionais, perfis/permissões diferenciados, deploy em nuvem.
- Compra real de equipamentos; simulação de alta fidelidade.

## Anti-metas
- Qualquer conta Google entrar sem estar na lista.
- Preços inventados sem fonte/data.

## Restrições
- Sessão de desenvolvimento roda em nuvem: entregamos Docker Compose; o usuário sobe no servidor local.
- Segredos (Google OAuth, chave de API) só por variáveis de ambiente, nunca no repositório.

## Abordagens consideradas
1. **Node/TypeScript + Three.js + SQLite + Docker (escolhida)**: um runtime só, 3D nativo no navegador, simples de hospedar localmente.
2. Python (FastAPI) + frontend separado: mais peças para manter, sem ganho agora.
3. Engine de jogo (Godot/Unity): visual rico, mas pesado para hospedar e para login web.

## Decisões (minhas, a confirmar)
- Stack: Node 22, TypeScript, Express, Passport Google OAuth2, sessão em cookie, SQLite (better-sqlite3), frontend Vite + Three.js (câmera ortográfica isométrica).
- Lista de e-mails: variável `ALLOWED_EMAILS` (separada por vírgula).
- Agentes chamam a API Anthropic via SDK; modelos: especialista=opus, subagentes=haiku (configurável por agente).
- Pesquisa de preços usa ferramenta de busca web do provedor de LLM; resultado salvo em tabela `quotes`.
- Simulação v1: modelo analítico simples (capacidade vs. carga, N+1, consumo kW/BTU), exibido sobre o 3D.

## Etapas
1. Esqueleto: servidor, login Google + allowlist, Docker, cena isométrica com containers.
2. Agentes: framework + especialista e 2 subagentes, painel de chat/tarefas.
3. Projetista: ranking custo-benefício, modelo 3D, simulação.

## A cargo do construtor
Layout exato dos containers, estilo visual dos personagens, schema detalhado do SQLite.
