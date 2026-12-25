import { createHash, randomBytes } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";
import { env } from "../../config/env.js";
import type { users } from "../../infrastructure/database/schema/index.js";

export const ACCESS_TTL_SECONDS = 15 * 60;
export const REFRESH_TTL_MS = 30 * 86_400_000;
export const REFRESH_TTL_UNREMEMBERED_MS = 12 * 3_600_000; // without "Remember me", counted from the last visit

const secret = new TextEncoder().encode(env.JWT_SECRET);
const ISSUER = "ai-tutor-api";

// sessionVersion: the user's when the token was issued. A password reset raises it (requireCurrentSession).
export type AuthUser = { userId: string; role: (typeof users.$inferSelect)["role"]; orgId: string; sessionVersion: number };

// Access token: short-lived and never stored. Checking it needs no database read.
export const signAccessToken = ({ userId, role, orgId, sessionVersion }: AuthUser) =>
  new SignJWT({ role, org: orgId, sv: sessionVersion })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TTL_SECONDS}s`)
    .sign(secret);

export async function verifyAccessToken(token: string): Promise<AuthUser> {
  const { payload } = await jwtVerify(token, secret, { issuer: ISSUER, algorithms: ["HS256"] });  // only the algorithm we sign with
  return { userId: payload.sub!, role: payload.role as AuthUser["role"], orgId: payload.org as string, sessionVersion: (payload.sv as number | undefined) ?? 0 }; // tokens from before 15 Nov have no sv
}

// Refresh token: 32 random bytes. Only its SHA-256 is stored; random tokens need no slow hash.
// 256 random bits, URL-safe: refresh tokens and password-reset links.
export const randomToken = () => randomBytes(32).toString("base64url");
export const newRefreshToken = randomToken;
export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
