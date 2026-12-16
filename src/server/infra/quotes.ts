import type { Db } from "../db.js";
import type { RunDeps } from "../agents/runner.js";
import { MODEL_IDS } from "../agents/runner.js";

export interface Quote { item: string; priceBrl: number; sourceUrl: string; quotedAt: string }

export function saveQuote(db: Db, q: Quote): boolean {
  if (!Number.isFinite(q.priceBrl) || q.priceBrl <= 0 || !/^https?:\/\//i.test(q.sourceUrl ?? "") || !q.quotedAt) return false;
  db.prepare("INSERT INTO quotes(item, price_brl, source_url, quoted_at) VALUES (?,?,?,?)").run(q.item, q.priceBrl, q.sourceUrl, q.quotedAt);
  return true;
}

export function latestQuotes(db: Db, item: string): Quote[] {
  return (db.prepare("SELECT item, price_brl AS priceBrl, source_url AS sourceUrl, quoted_at AS quotedAt FROM quotes WHERE item=? ORDER BY quoted_at DESC, id DESC").all(item)) as Quote[];
}

/** Pede ao agente haiku (com busca web) cotações em JSON; só persiste as válidas. */
export async function researchPrices(items: string[], deps: { db: Db; run: RunDeps; prompt: string }): Promise<Quote[]> {
  const saved: Quote[] = [];
  for (const item of items) {
    const res: any = await (deps.run.client as any).messages.create({
      model: MODEL_IDS.haiku,
      max_tokens: 2048,
      system: deps.prompt + '\nResponda SOMENTE com JSON: [{"priceBrl":number,"sourceUrl":string}] com ofertas reais encontradas.',
      tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 3 }],
      messages: [{ role: "user", content: `Cotações em BRL para: ${item}` }],
    });
    const text = res.content.map((b: any) => (b.type === "text" ? b.text : "")).join("");
    const m = text.match(/\[[\s\S]*\]/);
    if (!m) continue;
    let arr: any[] = [];
    try { arr = JSON.parse(m[0]); } catch { continue; }
    for (const o of arr) {
      if (!o || typeof o !== "object") continue;
      const q: Quote = { item, priceBrl: Number(o.priceBrl), sourceUrl: String(o.sourceUrl ?? ""), quotedAt: new Date().toISOString().slice(0, 10) };
      if (saveQuote(deps.db, q)) saved.push(q);
    }
  }
  return saved;
}
