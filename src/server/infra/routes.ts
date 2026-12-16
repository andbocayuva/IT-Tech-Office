import type { Express } from "express";
import type { Db } from "../db.js";
import type { RunDeps } from "../agents/runner.js";
import { researchPrices } from "./quotes.js";
import { rankOptions, buildPlan, type Option } from "./ranking.js";
import { simulate } from "./simulate.js";

export function registerInfraRoutes(app: Express, deps: { db: Db; run: RunDeps; researcherPrompt: string }) {
  app.post("/api/infra/research", async (req, res) => {
    const items = Array.isArray(req.body?.items) ? req.body.items.map(String).filter(Boolean) : [];
    if (!items.length) return res.status(400).json({ error: "informe items" });
    try {
      res.json({ quotes: await researchPrices(items, { db: deps.db, run: deps.run, prompt: deps.researcherPrompt }) });
    } catch (e: any) { res.status(502).json({ error: e.message }); }
  });

  app.post("/api/infra/design", (req, res) => {
    const { budgetBrl, load, options } = req.body ?? {};
    if (!(budgetBrl > 0) || !(load > 0) || load > 1e7 || !Array.isArray(options) || options.length > 200) return res.status(400).json({ error: "budgetBrl, load e options são obrigatórios" });
    const ranked = rankOptions((options as Option[]).filter((o) => Number.isFinite(o?.watts)), budgetBrl);
    if (!ranked.ranked.length) return res.json({ ...ranked, plan: null, sim: null });
    for (const choice of ranked.ranked) {
      const plan = buildPlan(choice, load, budgetBrl);
      if (plan) return res.json({ ...ranked, choice, plan, sim: simulate(plan) });
    }
    res.json({ ranked: ranked.ranked, reason: "Nenhuma opção atende a carga dentro do orçamento.", plan: null, sim: null });
  });
}
