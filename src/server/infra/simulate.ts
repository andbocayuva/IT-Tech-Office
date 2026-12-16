import type { Option } from "./ranking.js";

export interface Plan { units: Option[]; load: number }
export interface SimResult { loadPct: number; redundant: boolean; kw: number; btu: number; warnings: string[] }

export function simulate(plan: Plan): SimResult {
  const total = plan.units.reduce((s, u) => s + u.capacity, 0);
  const warnings: string[] = [];
  if (total === 0) {
    return { loadPct: 0, redundant: false, kw: 0, btu: 0, warnings: ["Nenhuma unidade no projeto."] };
  }
  const loadPct = Math.round((plan.load / total) * 100);
  const biggest = Math.max(...plan.units.map((u) => u.capacity));
  const redundant = total - biggest >= plan.load;
  const kw = plan.units.reduce((s, u) => s + u.watts, 0) / 1000;
  if (!redundant) warnings.push("Sem redundância N+1: a falha de uma unidade derruba a carga.");
  if (loadPct > 80) warnings.push(`Carga em ${loadPct}% da capacidade (acima de 80%).`);
  return { loadPct, redundant, kw, btu: kw * 3412.14, warnings };
}
