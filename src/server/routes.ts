import type { Express } from "express";
import { loadAgents } from "./agents/loader.js";
import { runAgent, type RunDeps } from "./agents/runner.js";
import type { Db } from "./db.js";

export function registerRoutes(app: Express, deps: { db: Db; run: RunDeps; agentsDir: string }) {
  const agents = loadAgents(deps.agentsDir);
  app.get("/api/agents", (_req, res) => res.json(agents.map(({ prompt, ...a }) => a)));
  app.post("/api/agents/:id/chat", async (req, res) => {
    const def = agents.find((a) => a.id === req.params.id);
    const message = String(req.body?.message ?? "").trim();
    if (!def) return res.status(404).json({ error: "agente não encontrado" });
    if (!message) return res.status(400).json({ error: "mensagem vazia" });
    try {
      const history = deps.db.prepare("SELECT role, content FROM messages WHERE agent_id=? ORDER BY id DESC LIMIT 20").all(def.id).reverse() as any[];
      const reply = await runAgent(def, [...history, { role: "user", content: message }], deps.run);
      const ins = deps.db.prepare("INSERT INTO messages(agent_id, role, content) VALUES (?,?,?)");
      ins.run(def.id, "user", message); ins.run(def.id, "assistant", reply);
      res.json({ reply });
    } catch (e: any) {
      res.status(502).json({ error: `falha ao consultar o agente: ${e.message}` });
    }
  });
}
