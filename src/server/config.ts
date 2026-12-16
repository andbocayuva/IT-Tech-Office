export interface Config {
  allowedEmails: string;
  sessionSecret: string;
  baseUrl: string;
  googleClientId?: string;
  googleClientSecret?: string;
  port?: number;
  anthropicApiKey?: string;
  dbPath?: string;
}

export function loadConfig(env = process.env): Config {
  return {
    allowedEmails: env.ALLOWED_EMAILS ?? "",
    sessionSecret: env.SESSION_SECRET ?? "dev-secret",
    baseUrl: env.BASE_URL ?? "http://localhost:3000",
    googleClientId: env.GOOGLE_CLIENT_ID,
    googleClientSecret: env.GOOGLE_CLIENT_SECRET,
    port: Number(env.PORT ?? 3000),
    anthropicApiKey: env.ANTHROPIC_API_KEY,
    dbPath: env.DB_PATH ?? "data/office.db",
  };
}

export function assertSecureConfig(cfg: Config, nodeEnv = process.env.NODE_ENV) {
  if (nodeEnv !== "production") return;
  if (["dev-secret", "troque-isto", ""].includes(cfg.sessionSecret) || cfg.sessionSecret.length < 16)
    throw new Error("SESSION_SECRET ausente ou fraco (mín. 16 caracteres) — defina no .env");
}
