export interface Option { model: string; priceBrl: number; capacity: number; watts: number }
export interface Scored extends Option { score: number }

export function rankOptions(opts: Option[], budgetBrl: number): { ranked: Scored[]; reason?: string } {
  const valid = opts.filter((o) => Number.isFinite(o.priceBrl) && o.priceBrl > 0 && o.capacity > 0);
  const fit = valid.filter((o) => o.priceBrl <= budgetBrl);
  if (fit.length === 0) {
    const min = valid.length ? Math.min(...valid.map((o) => o.priceBrl)) : undefined;
    return { ranked: [], reason: min ? `Orçamento (R$ ${budgetBrl}) menor que a opção mais barata (R$ ${min}).` : "Nenhuma opção válida para avaliar." };
  }
  return { ranked: fit.map((o) => ({ ...o, score: o.capacity / o.priceBrl })).sort((a, b) => b.score - a.score) };
}

import type { Plan } from "./simulate.js";

/** Menor nº de unidades com N+1 dentro do orçamento; senão o mínimo que atende a carga; senão null. */
export function buildPlan(opt: Option, load: number, budgetBrl: number): Plan | null {
  const maxN = Math.min(Math.floor(budgetBrl / opt.priceBrl), 1000);
  const needed = Math.ceil(load / opt.capacity);
  const n1 = needed + 1;
  const n = n1 <= maxN ? n1 : needed <= maxN ? needed : 0;
  if (n < 1) return null;
  return { units: Array.from({ length: n }, () => opt), load };
}
