import type { Request } from "express";
import { ipKeyGenerator, type Options, rateLimit } from "express-rate-limit";
import { Redis } from "ioredis";
import { RedisStore } from "rate-limit-redis";
import { env } from "../../config/env.js";
import { connection } from "../../infrastructure/queue/connection.js";
import { AppError } from "../errors/app-error.js";

const MINUTE = 60_000;

// Counters in Redis survive a restart or the free plan's sleep. Tests keep them in memory: every test file
// logs in from 127.0.0.1, and shared counters would carry over between files and runs.
const redis = env.NODE_ENV === "test" ? undefined : new Redis({ ...connection, maxRetriesPerRequest: 1 });
export const redisStore = (name: string, client: Redis) =>
  new RedisStore({ prefix: `rate:${name}:`, sendCommand: (command: string, ...args: string[]) => client.call(command, ...args) as never });

// With Redis down, limits are off (and each request logs it) rather than the whole API refusing learners.
export const limiter = (name: string, windowMs: number, limit: number, extra: Partial<Options> = {}) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    store: redis && redisStore(name, redis),
    passOnStoreError: true,
    handler: (_req, _res, next) => next(new AppError(429, "RATE_LIMITED", "Too many attempts, try again later")),
    ...extra,
  });

// A college lab, a hostel or a mobile network puts a whole class behind one address, so these only stop scripts.
export const loginByIp = limiter("login-ip", 15 * MINUTE, 100);
export const registerByIp = limiter("register-ip", 60 * MINUTE, 60);
export const refreshByIp = limiter("refresh-ip", MINUTE, 30);

// Runs before validation: a non-string email must not crash it, and the cap (longest valid email, 254) stops huge keys.
const emailOf = (req: Request) => (typeof req.body?.email === "string" ? req.body.email.slice(0, 254).toLowerCase() : "");

// Failed logins only, so the owner is never counted for logging in. Once a limit is hit, every login it covers is
// refused, the right password too. So the tight one is per email and address: a stranger's guesses slow the
// stranger, not the owner. The loose one per email stops guessing from many addresses at once.
export const loginFailuresByEmailAndIp = limiter("login-fail-email-ip", 15 * MINUTE, 5, {
  keyGenerator: (req) => `${ipKeyGenerator(req.ip ?? "")}|${emailOf(req)}`,
  skipSuccessfulRequests: true,
});
export const loginFailuresByEmail = limiter("login-fail-email", 15 * MINUTE, 30, { keyGenerator: emailOf, skipSuccessfulRequests: true });

// Every run costs sandbox time: cap it per learner. Runs after authenticate, so req.auth is set.
export const submissionsByUser = limiter("submissions", MINUTE, 10, { keyGenerator: (req) => req.auth!.userId });

// The placement test: about one answer a minute is normal, so 30 a minute only stops scripts.
export const diagnosticByUser = limiter("diagnostic", MINUTE, 30, { keyGenerator: (req) => req.auth!.userId });

// Each live hint costs money and the ladder only goes up: 10 a minute is plenty for a person.
export const hintsByUser = limiter("hints", MINUTE, 10, { keyGenerator: (req) => req.auth!.userId });

// "Download my data" reads every learner table: 5 an hour is plenty.
export const dataExportByUser = limiter("data-export", 60 * MINUTE, 5, { keyGenerator: (req) => req.auth!.userId });

// Each opt-in switch keeps a proof row: 30 changes an hour is far more than a person makes.
export const consentsByUser = limiter("consents", 60 * MINUTE, 30, { keyGenerator: (req) => req.auth!.userId });

// Deleting the account asks for the password again: each try is a guess, so the login-failure pace.
export const deletionByUser = limiter("deletion", 15 * MINUTE, 5, { keyGenerator: (req) => req.auth!.userId });

// Reset emails cost money: few requests per IP. Each account also gets at most one email per 5 minutes (M1 service).
export const forgotByIp = limiter("forgot-ip", 15 * MINUTE, 5);
export const resetByIp = limiter("reset-ip", 15 * MINUTE, 10);

// A whole class confirms from one address within minutes; a link is 256 random bits, so this only stops scripts.
export const confirmByIp = limiter("confirm-ip", 15 * MINUTE, 100);
// Each account gets at most one confirmation email per 5 minutes anyway (M1 service).
export const resendByIp = limiter("resend-ip", 15 * MINUTE, 20);

// A video course runs on the learner's own key, but holds a worker for minutes: 10 a day is plenty.
export const guidedDraftsByUser = limiter("guided-drafts", 24 * 60 * MINUTE, 10, { keyGenerator: (req) => req.auth!.userId, skipFailedRequests: true });

// A tutor turn takes a person far longer than this; it stops a script burning through the learner's own key.
export const tutorByUser = limiter("tutor", MINUTE, 20, { keyGenerator: (req) => req.auth!.userId });

// Saving an AI key makes one call to the provider: 10 tries an hour covers typos, not a script.
export const aiKeysByUser = limiter("ai-keys", 60 * MINUTE, 10, { keyGenerator: (req) => req.auth!.userId });
