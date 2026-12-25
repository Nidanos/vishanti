import { v7 as uuidv7 } from "uuid";
import { env } from "../../../config/env.js";
import { isUniqueViolation } from "../../../infrastructure/database/errors.js";
import { sendMail } from "../../../infrastructure/mail/mailer.js";
import { DUMMY_HASH, hashPassword, verifyPassword } from "../../../shared/auth/password.js";
import {
  type AuthUser,
  newRefreshToken,
  randomToken,
  REFRESH_TTL_MS,
  REFRESH_TTL_UNREMEMBERED_MS,
  sha256,
  signAccessToken,
} from "../../../shared/auth/tokens.js";
import { AppError } from "../../../shared/errors/app-error.js";
import * as repo from "../repositories/auth.repository.js";
import type { RegisterInput } from "../schemas/auth.schemas.js";
import { alreadyRegisteredEmail, confirmEmail as confirmationEmail } from "./confirm-email.js";
import { resetEmail } from "./reset-email.js";

type Client = "web" | "mobile";
type Device = { userAgent?: string; ip?: string };

// When two tabs refresh at once, the second shows a just-replaced token: allow that briefly.
const REUSE_GRACE_MS = 20_000;
const RESET_LINK_MINUTES = 30; // ADR-0017
const CONFIRM_LINK_HOURS = 24;
const EMAIL_GAP_MINUTES = 5; // at most one reset or confirmation email per account in this time
// The DOCS/legal version users agree to. Bump it when the Privacy Policy or Terms change.
export const LEGAL_VERSION = "0.2";

const invalidCredentials = () => new AppError(401, "INVALID_CREDENTIALS", "Email or password is incorrect");
export const loginAgain = () => new AppError(401, "UNAUTHENTICATED", "Please log in again");

// Sign-up is for adults (the schema refuses under-18s for the pilot), so the account starts active, but it can't
// log in until the address is confirmed. The caller can't tell a new address from a taken one: both cost a
// password hash and an insert, and the emails go after the reply (security review M2).
export async function register({ email, password, displayName, dateOfBirth, aiTraining, research }: RegisterInput) {
  const consentKinds: repo.ConsentKind[] = ["data_processing", "terms"];
  if (aiTraining) consentKinds.push("ai_training");
  if (research) consentKinds.push("research_study");

  const passwordHash = await hashPassword(password);
  try {
    const user = await repo.createLearner({ email, passwordHash, displayName, dateOfBirth }, consentKinds, LEGAL_VERSION);
    void sendConfirmLink(user).catch((err) => console.error("Confirmation link failed", err));
  } catch (err) {
    if (!isUniqueViolation(err)) throw err;
    void sendResetLink(email, alreadyRegisteredEmail).catch((err) => console.error("Already-registered email failed", err));
  }
}

// A new confirmation link, replacing any unused one; null if one was made since `unlessMadeSince`.
async function newConfirmLink(userId: string, unlessMadeSince: Date) {
  const token = randomToken();
  const created = await repo.createConfirmToken(userId, sha256(token), new Date(Date.now() + CONFIRM_LINK_HOURS * 3_600_000), unlessMadeSince);
  return created ? `${env.WEB_ORIGIN}/confirm-email#token=${token}` : null;
}

async function sendConfirmLink(user: { id: string; email: string }) {
  const link = await newConfirmLink(user.id, new Date(Date.now() - EMAIL_GAP_MINUTES * 60_000));
  if (link) await sendMail({ to: user.email, ...confirmationEmail(link, CONFIRM_LINK_HOURS) });
}

// For support (pnpm user:confirm-link) when the email never arrives: a link to pass on by hand.
export async function confirmLinkFor(email: string) {
  const user = await repo.findUserByEmail(email);
  if (user?.status !== "active" || user.emailVerifiedAt) return null;
  return newConfirmLink(user.id, new Date());
}

// POST /auth/confirm-email: the link from the sign-up email.
export async function confirmEmail(token: string) {
  if (!(await repo.confirmEmail(sha256(token)))) {
    throw new AppError(400, "CONFIRM_LINK_INVALID", "This link is invalid or has expired. Log in: if your email still needs confirming, you can ask for a new link there.");
  }
}

// POST /auth/resend-confirmation: like forgot-password, the same reply for every email and the work after it.
export function resendConfirmation(email: string) {
  void (async () => {
    const user = await repo.findUserByEmail(email);
    if (user?.status === "active" && !user.emailVerifiedAt) await sendConfirmLink(user);
  })().catch((err) => console.error("Confirmation link failed", err));
}

// Same error and same timing for a wrong email and a wrong password: no account discovery.
export async function login(input: { email: string; password: string; remember: boolean }, client: Client, device: Device) {
  const user = await repo.findUserByEmail(input.email);
  const valid = await verifyPassword(user?.passwordHash ?? DUMMY_HASH, input.password);
  if (!user || !valid) throw invalidCredentials();
  if (user.status === "pending_parent") {
    throw new AppError(403, "PARENT_APPROVAL_PENDING", "A parent or guardian needs to approve this account first");
  }
  if (user.status !== "active") throw invalidCredentials();
  if (!user.emailVerifiedAt) throw new AppError(403, "EMAIL_NOT_CONFIRMED", "Confirm your email first with the link we sent you");

  if (!(await repo.markLoggedIn(user.id))) throw invalidCredentials();
  return issueSession({ userId: user.id, role: user.role, orgId: user.orgId, sessionVersion: user.sessionVersion }, uuidv7(), client, device, input.remember);
}

// Rotation: every refresh replaces the token. An old token coming back means it was copied,
// so the whole login (family) is revoked. So is any login of an account waiting to be deleted, and one
// issued before the latest password reset (even if it was saved just after it).
export async function refresh(token: string | undefined, device: Device) {
  const found = token && (await repo.findRefreshToken(sha256(token)));
  if (!found || found.token.expiresAt < new Date()) throw loginAgain();

  const { token: row, user } = found;
  const inGrace = row.replacedById && row.revokedAt && Date.now() - row.revokedAt.getTime() < REUSE_GRACE_MS;
  const staleSession = row.sessionVersion !== user.sessionVersion;
  if ((row.revokedAt && !inGrace) || staleSession || user.status !== "active" || user.deletionRequestedAt) {
    await repo.revokeFamily(row.familyId);
    throw loginAgain();
  }

  const session = await issueSession({ userId: user.id, role: user.role, orgId: user.orgId, sessionVersion: row.sessionVersion }, row.familyId, row.client, device, row.remember);
  await repo.markReplaced(row.id, session.refreshTokenId);
  return session;
}

export async function logout(token: string | undefined) {
  const found = token && (await repo.findRefreshToken(sha256(token)));
  if (found) await repo.revokeFamily(found.token.familyId);
}

// An access token lives 15 minutes without a database read. The account's most sensitive routes check that
// the account is still usable and that no password reset came after the token (security review L2).
export async function assertCurrentSession({ userId, sessionVersion }: AuthUser) {
  if ((await repo.findUsableSessionVersion(userId)) !== sessionVersion) throw loginAgain();
}

export async function me(userId: string) {
  const user = await repo.findActiveUser(userId);
  if (!user) throw loginAgain();
  return user;
}

async function issueSession(user: AuthUser, familyId: string, client: Client, device: Device, remember: boolean) {
  const refreshToken = newRefreshToken();
  const refreshTokenId = await repo.insertRefreshToken({
    userId: user.userId,
    familyId,
    tokenHash: sha256(refreshToken),
    client,
    ...device,
    remember,
    expiresAt: new Date(Date.now() + (remember ? REFRESH_TTL_MS : REFRESH_TTL_UNREMEMBERED_MS)),
    sessionVersion: user.sessionVersion,
  });
  return { accessToken: await signAccessToken(user), refreshToken, refreshTokenId, client, remember };
}

// For M13: learner counts and research opt-ins.
export const learnerStats = repo.learnerStats;

// POST /auth/forgot-password (ADR-0017). All the work happens after the reply, which is the same for
// every email, so neither the reply nor its timing says whether an account exists.
export function forgotPassword(email: string) {
  void sendResetLink(email).catch((err) => console.error("Password reset link failed", err));
}

async function sendResetLink(email: string, template = resetEmail) {
  const user = await repo.findUserByEmail(email);
  if (!user || user.status !== "active") return;
  const token = randomToken();
  const now = Date.now();
  // Asking again within the gap sends nothing: the recent link still works. That caps the emails one
  // inbox can get without a per-email limit that anyone could fill to lock its owner out.
  const created = await repo.createResetToken(user.id, sha256(token), new Date(now + RESET_LINK_MINUTES * 60_000), new Date(now - EMAIL_GAP_MINUTES * 60_000));
  if (!created) return;
  // The token travels in the #fragment, which browsers never send to a server or put in a Referer header.
  const link = `${env.WEB_ORIGIN}/reset-password#token=${token}`;
  await sendMail({ to: user.email, ...template(link, RESET_LINK_MINUTES) });
}

// POST /auth/reset-password: a live link sets the new password and logs the account out everywhere.
export async function resetPassword(token: string, password: string) {
  const invalid = () => new AppError(400, "RESET_LINK_INVALID", "This reset link is invalid or has expired. Ask for a new one.");
  const found = await repo.findLiveResetToken(sha256(token));
  if (!found) throw invalid();
  if (!(await repo.resetPassword(found.id, found.userId, await hashPassword(password)))) throw invalid();
}
