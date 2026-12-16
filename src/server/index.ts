import express from "express";
import path from "node:path";
import { loadConfig, assertSecureConfig } from "./config.js";
import { createApp } from "./app.js";

const cfg = loadConfig();
assertSecureConfig(cfg);
import { openDb } from "./db.js";
import { SqliteSessionStore } from "./session-store.js";
import { makeClient } from "./agents/runner.js";
import { registerRoutes } from "./routes.js";
import { registerInfraRoutes } from "./infra/routes.js";
import fs from "node:fs";

const db = openDb(cfg.dbPath!);
const run = { client: makeClient(cfg.anthropicApiKey) };
const app = createApp(cfg, (a) => {
  registerRoutes(a, { db, run, agentsDir: "agents" });
  registerInfraRoutes(a, { db, run, researcherPrompt: fs.readFileSync("agents/price-researcher/prompt.md", "utf8") });
}, new SqliteSessionStore(db));
const webDir = path.resolve("dist/web");
app.use(express.static(webDir));
app.listen(cfg.port, () => console.log(`IT Tech Office em :${cfg.port}`));
