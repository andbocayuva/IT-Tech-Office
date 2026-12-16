import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

export type Db = Database.Database;

export function openDb(file: string): Db {
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.exec(`
    CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY, agent_id TEXT, role TEXT, content TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
    CREATE TABLE IF NOT EXISTS quotes(id INTEGER PRIMARY KEY, item TEXT NOT NULL, price_brl REAL NOT NULL, source_url TEXT NOT NULL, quoted_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS projects(id INTEGER PRIMARY KEY, name TEXT, budget_brl REAL, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
  `);
  return db;
}
