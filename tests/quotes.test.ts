import { describe, it, expect } from "vitest";
import { openDb } from "../src/server/db.js";
import { saveQuote, latestQuotes } from "../src/server/infra/quotes.js";

const q = (o: Partial<Parameters<typeof saveQuote>[1]> = {}) => ({ item: "switch 24p", priceBrl: 1500, sourceUrl: "https://loja.com/x", quotedAt: "2026-12-01", ...o });

describe("quotes", () => {
  it("descarta preço inválido e sem fonte", () => {
    const db = openDb(":memory:");
    expect(saveQuote(db, q({ priceBrl: NaN }))).toBe(false);
    expect(saveQuote(db, q({ priceBrl: 0 }))).toBe(false);
    expect(saveQuote(db, q({ priceBrl: -5 }))).toBe(false);
    expect(saveQuote(db, q({ sourceUrl: "" }))).toBe(false);
    expect(latestQuotes(db, "switch 24p")).toHaveLength(0);
  });
  it("latestQuotes ordena por quoted_at desc", () => {
    const db = openDb(":memory:");
    saveQuote(db, q({ quotedAt: "2026-11-01" }));
    saveQuote(db, q({ quotedAt: "2026-12-01", priceBrl: 1400 }));
    expect(latestQuotes(db, "switch 24p").map((x) => x.priceBrl)).toEqual([1400, 1500]);
  });
});
