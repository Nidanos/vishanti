import type { RequestHandler } from "express";
import { env } from "../../config/env.js";
import { secretMatcher } from "../crypto/same-secret.js";
import { AppError } from "../errors/app-error.js";

const isTeamKey = secretMatcher(env.TEAM_KEY);

// In production the API answers two callers only: the web site (Vercel adds ORIGIN_SECRET, see vercel-visitor)
// and the team's local web app and scripts (they send TEAM_KEY). Anyone else calling the Render address directly
// gets 403: there it would share Cloudflare's addresses, so the per-IP limits barely apply (ADR-0024).
// Runs after vercelVisitor. /health stays open for Render's health check.
export const frontDoor =
  (enforced: boolean): RequestHandler =>
  (req, _res, next) => {
    const sent = req.headers["x-team-key"];
    delete req.headers["x-team-key"];
    if (!enforced || req.viaSite || isTeamKey(sent)) return next();
    throw new AppError(403, "USE_THE_SITE", "Use Vishanti at its web address");
  };
