import { describe, it, expect } from "vitest";
import request from "supertest";
import { assertSecureConfig } from "../src/server/config.js";
import { createApp } from "../src/server/app.js";
import { makeClient } from "../src/server/agents/runner.js";
import { buildPlan } from "../src/server/infra/ranking.js";
import { SqliteSessionStore } from "../src/server/session-store.js";
import { openDb } from "../src/server/db.js";

const base = { allowedEmails: "a@x.com", baseUrl: "https://office.local" };

describe("hardening", () => {
  it("produção rejeita segredo fraco", () => {
    expect(() => assertSecureConfig({ ...base, sessionSecret: "dev-secret" }, "production")).toThrow();
    expect(() => assertSecureConfig({ ...base, sessionSecret: "troque-isto" }, "production")).toThrow();
    expect(() => assertSecureConfig({ ...base, sessionSecret: "x".repeat(32) }, "production")).not.toThrow();
    expect(() => assertSecureConfig({ ...base, sessionSecret: "dev-secret" }, "development")).not.toThrow();
  });
  it("makeClient sem chave não lança", () => {
    expect(() => makeClient(undefined)).not.toThrow();
  });
  it("cookie de sessão é httpOnly e secure em https", async () => {
    const app = createApp({ ...base, sessionSecret: "s" }, (a) => a.get("/t", (req, res) => { (req.session as any).x = 1; res.send("ok"); }));
    const r = await request(app).get("/t").set("X-Forwarded-Proto", "https");
    const c = String(r.headers["set-cookie"]);
    expect(c).toMatch(/HttpOnly/i);
    expect(c).toMatch(/Secure/i);
  });
  it("sessão persiste no SQLite", async () => {
    const store = new SqliteSessionStore(openDb(":memory:"));
    await new Promise<void>((ok) => store.set("sid", { cookie: { maxAge: 10000 } } as any, () => ok()));
    const got = await new Promise<any>((ok) => store.get("sid", (_e, s) => ok(s)));
    expect(got).toBeTruthy();
    await new Promise<void>((ok) => store.destroy("sid", () => ok()));
    expect(await new Promise<any>((ok) => store.get("sid", (_e, s) => ok(s)))).toBeFalsy();
  });
  it("buildPlan com carga absurda não aloca bilhões", () => {
    expect(buildPlan({ model: "A", priceBrl: 1, capacity: 1, watts: 1 }, 1e9, 1e12)).toBeNull();
  });
});
