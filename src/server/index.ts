import express from "express";
import path from "node:path";
import { loadConfig } from "./config.js";
import { createApp } from "./app.js";

const cfg = loadConfig();
import { openDb } from "./db.js";
import { makeClient } from "./agents/runner.js";
import { registerRoutes } from "./routes.js";

const db = openDb(cfg.dbPath!);
const app = createApp(cfg, (a) => registerRoutes(a, { db, run: { client: makeClient(cfg.anthropicApiKey) }, agentsDir: "agents" }));
const webDir = path.resolve("dist/web");
app.use(express.static(webDir));
app.listen(cfg.port, () => console.log(`IT Tech Office em :${cfg.port}`));
