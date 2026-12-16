import { describe, it, expect } from "vitest";
import request from "supertest";
import { loadAgents } from "../src/server/agents/loader.js";
import { runAgent } from "../src/server/agents/runner.js";
import { createApp } from "../src/server/app.js";

describe("agents", () => {
  it("loader lê as 3 pastas e valida modelo", () => {
    const a = loadAgents("agents");
    expect(a.map((x) => x.id).sort()).toEqual(["infra-designer", "infra-specialist", "price-researcher"]);
    expect(a.find((x) => x.id === "infra-specialist")!.model).toBe("opus");
    expect(a.find((x) => x.id === "price-researcher")!.model).toBe("haiku");
  });
  it("runAgent devolve o texto do cliente fake", async () => {
    const def = loadAgents("agents")[0];
    const client = { messages: { create: async () => ({ content: [{ type: "text", text: "olá" }] }) } };
    expect(await runAgent(def, [{ role: "user", content: "oi" }], { client: client as any })).toBe("olá");
  });
  it("chat sem auth → 401", async () => {
    const app = createApp({ allowedEmails: "a@x.com", sessionSecret: "s", baseUrl: "x" });
    expect((await request(app).post("/api/agents/infra-specialist/chat").send({ message: "oi" })).status).toBe(401);
  });
});
