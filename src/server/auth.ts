import type { Express, Request, Response, NextFunction } from "express";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import type { Config } from "./config.js";

export function isAllowed(email: string, allowed: string): boolean {
  const list = allowed.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  return list.length > 0 && list.includes(email.trim().toLowerCase());
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (req.isAuthenticated?.()) return next();
  res.status(401).json({ error: "unauthenticated" });
}

export function setupAuth(app: Express, cfg: Config) {
  passport.serializeUser((u, done) => done(null, u as Express.User));
  passport.deserializeUser((u, done) => done(null, u as Express.User));

  if (cfg.googleClientId && cfg.googleClientSecret) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: cfg.googleClientId,
          clientSecret: cfg.googleClientSecret,
          callbackURL: `${cfg.baseUrl}/auth/google/callback`,
        },
        (_at, _rt, profile, done) => {
          const e0: any = profile.emails?.[0];
          const email = e0?.value ?? "";
          if (e0?.verified === false || !isAllowed(email, cfg.allowedEmails)) return done(null, false);
          done(null, { email, name: profile.displayName });
        },
      ),
    );
    app.get("/auth/google", passport.authenticate("google", { scope: ["profile", "email"] }));
    app.get(
      "/auth/google/callback",
      passport.authenticate("google", { failureRedirect: "/?denied=1" }),
      (_req, res) => res.redirect("/"),
    );
  }
  app.post("/auth/logout", (req, res) => {
    req.logout(() => res.redirect("/"));
  });
  app.get("/api/me", requireAuth, (req, res) => res.json(req.user));
}
