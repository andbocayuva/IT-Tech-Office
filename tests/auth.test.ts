import { describe, it, expect } from "vitest";
import request from "supertest";
import { isAllowed } from "../src/server/auth.js";
import { createApp } from "../src/server/app.js";

describe("isAllowed", () => {
  it("ignora caixa e espaços", () => {
    expect(isAllowed("A@x.com", " a@x.com ,b@y.com")).toBe(true);
  });
  it("lista vazia nega todos", () => {
    expect(isAllowed("a@x.com", "")).toBe(false);
    expect(isAllowed("a@x.com", " , ")).toBe(false);
  });
  it("e-mail fora da lista é negado", () => {
    expect(isAllowed("z@x.com", "a@x.com")).toBe(false);
  });
});

describe("app", () => {
  const app = createApp({ allowedEmails: "a@x.com", sessionSecret: "s", baseUrl: "http://localhost:3000" });
  it("/api/me sem sessão → 401 JSON", async () => {
    const r = await request(app).get("/api/me");
    expect(r.status).toBe(401);
    expect(r.type).toMatch(/json/);
  });
  it("/healthz → 200", async () => {
    expect((await request(app).get("/healthz")).status).toBe(200);
  });
});
