import { describe, it, expect } from "vitest";
import { buildLayout, type RoomDef } from "../src/shared/layout.js";

const rooms: RoomDef[] = [
  { id: "infra", name: "Infraestrutura", locked: false },
  { id: "sec", name: "Segurança", locked: true },
  { id: "dev", name: "Desenvolvimento", locked: true },
  { id: "sup", name: "Suporte", locked: true },
];

describe("buildLayout", () => {
  it("gera posições sem sobreposição e preserva locked", () => {
    const l = buildLayout(rooms);
    expect(l).toHaveLength(4);
    const keys = new Set(l.map((p) => `${p.x},${p.z}`));
    expect(keys.size).toBe(4);
    expect(l.find((p) => p.id === "infra")!.locked).toBe(false);
    expect(l.find((p) => p.id === "sec")!.locked).toBe(true);
  });
  it("lista vazia → vazio", () => {
    expect(buildLayout([])).toEqual([]);
  });
});
