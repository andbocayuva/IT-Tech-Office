import session from "express-session";
import type { Db } from "./db.js";

export class SqliteSessionStore extends session.Store {
  constructor(private db: Db) {
    super();
    db.exec("CREATE TABLE IF NOT EXISTS sessions(sid TEXT PRIMARY KEY, data TEXT NOT NULL, expires INTEGER NOT NULL)");
  }
  private exp(s: session.SessionData) {
    const max = s.cookie?.maxAge ?? 7 * 24 * 3600 * 1000;
    return Date.now() + max;
  }
  get(sid: string, cb: (err?: any, s?: session.SessionData | null) => void) {
    const row = this.db.prepare("SELECT data, expires FROM sessions WHERE sid=?").get(sid) as any;
    if (!row || row.expires < Date.now()) return cb(null, null);
    cb(null, JSON.parse(row.data));
  }
  set(sid: string, s: session.SessionData, cb?: (err?: any) => void) {
    this.db.prepare("INSERT OR REPLACE INTO sessions(sid,data,expires) VALUES (?,?,?)").run(sid, JSON.stringify(s), this.exp(s));
    cb?.();
  }
  destroy(sid: string, cb?: (err?: any) => void) {
    this.db.prepare("DELETE FROM sessions WHERE sid=?").run(sid);
    cb?.();
  }
}
