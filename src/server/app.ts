import express, { type Express } from "express";
import session from "express-session";
import passport from "passport";
import type { Config } from "./config.js";
import { setupAuth, requireAuth } from "./auth.js";

export function createApp(cfg: Config, extra?: (app: Express) => void, store?: session.Store): Express {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json());
  app.use(
    session({ secret: cfg.sessionSecret, store, resave: false, saveUninitialized: false, cookie: { sameSite: "lax", httpOnly: true, secure: cfg.baseUrl.startsWith("https"), maxAge: 7 * 24 * 3600 * 1000 } }),
  );
  app.use(passport.initialize());
  app.use(passport.session());
  app.get("/healthz", (_req, res) => res.send("ok"));
  setupAuth(app, cfg);
  app.use("/api", requireAuth);
  extra?.(app);
  return app;
}
