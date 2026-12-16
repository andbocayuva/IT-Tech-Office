import { describe, it, expect } from "vitest";
import { simulate } from "../src/server/infra/simulate.js";

const u = { model: "U", priceBrl: 1, capacity: 100, watts: 1000 };
describe("simulate", () => {
  it("carga 90% sem sobra → não redundante e avisa", () => {
    const r = simulate({ units: [u], load: 90 });
    expect(r.loadPct).toBe(90);
    expect(r.redundant).toBe(false);
    expect(r.warnings.join(" ")).toMatch(/redund/i);
  });
  it("2 unidades, carga 90 → N+1 ok", () => {
    expect(simulate({ units: [u, u], load: 90 }).redundant).toBe(true);
  });
  it("kw e BTU", () => {
    const r = simulate({ units: [u, u], load: 50 });
    expect(r.kw).toBe(2);
    expect(r.btu).toBeCloseTo(2 * 3412.14, 2);
  });
  it("sem unidades → aviso, sem exceção", () => {
    const r = simulate({ units: [], load: 10 });
    expect(r.redundant).toBe(false);
    expect(r.warnings.length).toBeGreaterThan(0);
  });
});
