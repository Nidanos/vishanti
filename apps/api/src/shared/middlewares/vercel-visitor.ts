import type { RequestHandler } from "express";
import { env } from "../../config/env.js";
import { secretMatcher } from "../crypto/same-secret.js";

declare global {
  namespace Express {
    interface Request {
      viaSite?: boolean; // came through the web site (Vercel), not straight to this API
    }
  }
}

const isOurSecret = secretMatcher(env.ORIGIN_SECRET);

// Client IP behind Vercel and Render (ADR-0024). Vercel replaces X-Forwarded-For with the visitor's IP and adds
// our secret; Render's proxy then appends its own hop. With the right secret only that first entry is kept, so
// req.ip is the visitor. Without it the header is left alone, and trust proxy stops a caller choosing its IP.
export const vercelVisitor: RequestHandler = (req, _res, next) => {
  const sent = req.headers["x-origin-secret"];
  delete req.headers["x-origin-secret"];
  if (isOurSecret(sent)) {
    req.viaSite = true;
    const visitor = String(req.headers["x-forwarded-for"] ?? "").split(",")[0].trim();
    if (visitor) req.headers["x-forwarded-for"] = visitor;
  }
  next();
};
