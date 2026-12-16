# Escritório de T.I.

Equipe de agentes especialistas de T.I. num escritório de containers (visão isométrica estilo The Sims 1).
Fase 1: Sala de Infraestrutura (especialista + pesquisador de preços + projetista).

## Subir no servidor local (24/7)
1. `cp .env.example .env` e preencha as variáveis.
2. Credenciais Google: https://console.cloud.google.com → APIs e serviços → Credenciais → ID do cliente OAuth (Aplicativo da Web).
   URI de redirecionamento: `<BASE_URL>/auth/google/callback`.
3. `ALLOWED_EMAILS` = e-mails autorizados, separados por vírgula. Vazio = ninguém entra.
4. `docker compose up -d --build` — reinicia sozinho (`restart: unless-stopped`); dados em `./data`.

## Desenvolvimento
`npm test`, `npm run dev`.
