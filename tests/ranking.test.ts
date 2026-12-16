import { describe, it, expect } from "vitest";
import { rankOptions } from "../src/server/infra/ranking.js";

const opts = [
  { model: "A", priceBrl: 1000, capacity: 100, watts: 200 },
  { model: "B", priceBrl: 2000, capacity: 300, watts: 300 },
  { model: "C", priceBrl: 9000, capacity: 5000, watts: 900 },
];
describe("rankOptions", () => {
  it("orçamento menor que o mais barato → vazio com motivo", () => {
    const r = rankOptions(opts, 500);
    expect(r.ranked).toEqual([]);
    expect(r.reason).toMatch(/orçamento/i);
  });
  it("melhor custo-benefício dentro do orçamento vence", () => {
    const r = rankOptions(opts, 3000);
    expect(r.ranked.map((x) => x.model)).toEqual(["B", "A"]);
  });
  it("ignora opções com preço inválido", () => {
    const r = rankOptions([{ model: "X", priceBrl: 0, capacity: 10, watts: 1 }, opts[0]], 3000);
    expect(r.ranked.map((x) => x.model)).toEqual(["A"]);
  });
});

import { buildPlan } from "../src/server/infra/ranking.js";
describe("buildPlan", () => {
  it("busca N+1 dentro do orçamento", () => {
    const p = buildPlan(opts[0], 150, 5000)!;
    expect(p.units).toHaveLength(3); // (3-1)*100 >= 150
  });
  it("sem orçamento p/ N+1, usa o mínimo que atende a carga", () => {
    const p = buildPlan(opts[0], 150, 2000)!;
    expect(p.units).toHaveLength(2);
  });
  it("orçamento nem para a carga → null", () => {
    expect(buildPlan(opts[0], 150, 1000)).toBeNull();
  });
});
