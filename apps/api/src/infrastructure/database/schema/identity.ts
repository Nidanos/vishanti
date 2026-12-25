import { sql } from "drizzle-orm";
import { type AnyPgColumn, boolean, check, date, index, inet, integer, pgEnum, pgTable, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { citext, createdAt, id, timestamps, tz } from "./columns.js";

export const orgKind = pgEnum("org_kind", ["personal", "institution"]);
export const userRole = pgEnum("user_role", ["LEARNER", "AUTHOR", "ADMIN"]);
// deleted: erased after DELETE /me; the row stays, anonymous, because consent records point at it.
export const userStatus = pgEnum("user_status", ["active", "disabled", "pending_parent", "deleted"]);
export const clientKind = pgEnum("client_kind", ["web", "mobile"]);
// data_processing and terms are required at sign-up; parental unlocks a minor; the rest are optional opt-ins (DOCS/legal).
export const consentKind = pgEnum("consent_kind", ["research_study", "data_processing", "terms", "parental", "ai_training"]);
export const aiProvider = pgEnum("ai_provider", ["gemini", "openai", "openrouter", "groq"]);
export const aiKeyStatus = pgEnum("ai_key_status", ["ok", "invalid"]);

// Every learner belongs to one; sign-up creates a hidden "personal" one, colleges become "institution".
export const organizations = pgTable("organizations", {
  id: id(),
  name: text().notNull(),
  slug: text().notNull().unique(),
  kind: orgKind().notNull().default("personal"),
  createdAt: createdAt(),
});

export const users = pgTable(
  "users",
  {
    id: id(),
    orgId: uuid().notNull().references(() => organizations.id),
    email: citext().notNull().unique(),
    displayName: text().notNull(),
    role: userRole().notNull().default("LEARNER"),
    passwordHash: text().notNull(),
    timezone: text().notNull().default("Asia/Kolkata"),
    dateOfBirth: date({ mode: "string" }), // required at sign-up; null only for accounts made before it
    status: userStatus().notNull().default("active"),
    emailVerifiedAt: tz(),
    lastLoginAt: tz(),
    deletionRequestedAt: tz(), // DELETE /me; logging in clears it, else the account is erased 7 days later
    // Raised by a password reset. A refresh token from an older version is refused, so a login or refresh
    // that was already under way when the reset ran can't keep its session (ADR-0017).
    sessionVersion: integer().notNull().default(0),
    ...timestamps,
  },
  (t) => [
    index().on(t.orgId),
    check("users_display_name_length", sql`char_length(${t.displayName}) between 1 and 80`),
  ],
);

// Tokens from one login share a familyId, so reuse of a stolen token can revoke them all.
export const refreshTokens = pgTable(
  "refresh_tokens",
  {
    id: id(),
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    familyId: uuid().notNull(),
    tokenHash: text().notNull().unique("refresh_tokens_token_hash_unique"),
    replacedById: uuid().references((): AnyPgColumn => refreshTokens.id, { onDelete: "set null" }),
    client: clientKind().notNull(),
    userAgent: text(),
    ip: inet(),
    expiresAt: tz().notNull(),
    remember: boolean().notNull().default(true), // "Remember me": 30 days; without it the login ends with the browser
    revokedAt: tz(),
    sessionVersion: integer().notNull().default(0), // the user's, when this token was issued
    createdAt: createdAt(),
  },
  (t) => [index().on(t.userId), index().on(t.familyId)],
);

// A "forgot password" link (ADR-0017): only its hash is stored; one use, 30 minutes, gone with the user.
export const passwordResetTokens = pgTable(
  "password_reset_tokens",
  {
    id: id(),
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text().notNull().unique("password_reset_tokens_token_hash_unique"),
    expiresAt: tz().notNull(),
    usedAt: tz(),
    createdAt: createdAt(),
  },
  (t) => [index().on(t.userId)],
);

// Sign-up sends one: using it proves the learner reads that inbox (security review M2). Like a reset link.
export const emailConfirmationTokens = pgTable(
  "email_confirmation_tokens",
  {
    id: id(),
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text().notNull().unique("email_confirmation_tokens_token_hash_unique"),
    expiresAt: tz().notNull(),
    usedAt: tz(),
    createdAt: createdAt(),
  },
  (t) => [index().on(t.userId)],
);

// Proof of what each user agreed to, and to which policy version. Kept after account deletion (DPDP).
export const consents = pgTable(
  "consents",
  {
    id: id(),
    userId: uuid().notNull().references(() => users.id),
    kind: consentKind().notNull(),
    policyVersion: text().notNull(),
    grantedAt: tz().notNull().defaultNow(),
    revokedAt: tz(),
  },
  (t) => [uniqueIndex("consents_one_live").on(t.userId, t.kind).where(sql`${t.revokedAt} is null`)],
);

// The learner's own AI key (ADR-0025). Sealed with AI_KEY_SECRET and the learner's id; only its last 4
// characters ever leave the server. "invalid": the provider refused it, so it isn't called again until replaced.
export const aiKeys = pgTable("ai_keys", {
  userId: uuid()
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  provider: aiProvider().notNull(),
  model: text().notNull(),
  sealedKey: text().notNull(),
  keyLast4: text().notNull(),
  status: aiKeyStatus().notNull().default("ok"),
  lastError: text(),
  lastUsedAt: tz(),
  ...timestamps,
});
