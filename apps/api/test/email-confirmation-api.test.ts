import { randomInt } from "node:crypto";
import { eq } from "drizzle-orm";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import { env } from "../src/config/env.js";
import { db } from "../src/infrastructure/database/index.js";
import { emailConfirmationTokens, users } from "../src/infrastructure/database/schema/index.js";
import { sendMail } from "../src/infrastructure/mail/mailer.js";
import { sha256 } from "../src/shared/auth/tokens.js";
import { uniq } from "./helpers.js";

vi.mock("../src/infrastructure/mail/mailer.js", () => ({ sendMail: vi.fn(async () => {}) }));
beforeEach(() => vi.mocked(sendMail).mockClear());

const AUTH = "/api/v1/auth";
const PASSWORD = "correct horse battery";
const client = () => request.agent(app).set("X-Forwarded-For", `10.4.${randomInt(256)}.${randomInt(256)}`).set("Origin", env.WEB_ORIGIN);
const settle = () => new Promise((resolve) => setTimeout(resolve, 200)); // "nothing was sent" can't be awaited
const account = (email = `${uniq()}@test.dev`) => ({ email, password: PASSWORD, displayName: "Asha", dateOfBirth: "2000-01-01", acceptTerms: true, acceptPrivacy: true });
const signUp = (body: object) => client().post(`${AUTH}/register`).send(body).expect(202);
const login = (email: string, password = PASSWORD) => client().post(`${AUTH}/login`).send({ email, password });
const confirm = (token: string) => client().post(`${AUTH}/confirm-email`).send({ token });
const resend = (email: string) => client().post(`${AUTH}/resend-confirmation`).send({ email }).expect(202);
const userOf = async (email: string) => (await db.select().from(users).where(eq(users.email, email)))[0];

// The last email sent, and the token in its link.
async function lastMail() {
  await vi.waitFor(() => expect(sendMail).toHaveBeenCalled());
  const mail = vi.mocked(sendMail).mock.calls.at(-1)![0];
  vi.mocked(sendMail).mockClear();
  return { mail, token: mail.text.match(/#token=([\w-]+)/)![1] };
}

describe("email confirmation (security review M2)", () => {
  it("emails a 24-hour link at sign-up, and login waits for it", async () => {
    const { email } = account();
    await signUp(account(email));
    const { mail, token } = await lastMail();
    expect(mail).toMatchObject({ to: email, subject: "Confirm your email for Vishanti" });
    expect(mail.text).toContain(`${env.WEB_ORIGIN}/confirm-email#token=`);
    expect(JSON.stringify(mail)).not.toContain("Asha"); // only the address goes to the email provider

    const [stored] = await db.select().from(emailConfirmationTokens).where(eq(emailConfirmationTokens.userId, (await userOf(email)).id));
    expect(stored.tokenHash).toBe(sha256(token));
    expect((stored.expiresAt.getTime() - Date.now()) / 3_600_000).toBeCloseTo(24, 1);

    expect((await login(email).expect(403)).body.error.code).toBe("EMAIL_NOT_CONFIRMED");
    expect((await login(email, "wrong password!!").expect(401)).body.error.code).toBe("INVALID_CREDENTIALS"); // says nothing more
    await confirm(token).expect(204);
    await login(email).expect(204);
    await confirm(token).expect(204); // a second click (or a mail scanner first) still reads as confirmed
    expect((await confirm("x".repeat(43)).expect(400)).body.error.code).toBe("CONFIRM_LINK_INVALID");
  });

  it("answers a taken address like a new one, and tells only its owner, with a reset link", async () => {
    const { email } = account();
    const first = await signUp(account(email));
    await lastMail();
    const second = await signUp({ ...account(email.toUpperCase()), password: "a different password" });
    expect(second.body).toEqual(first.body);

    const { mail } = await lastMail();
    expect(mail).toMatchObject({ to: email, subject: "You already have a Vishanti account" });
    expect(mail.text).toContain(`${env.WEB_ORIGIN}/reset-password#token=`);
    expect(await db.$count(users, eq(users.email, email))).toBe(1);
  });

  it("refuses an expired link", async () => {
    const { email } = account();
    await signUp(account(email));
    const { token } = await lastMail();
    await db.update(emailConfirmationTokens).set({ expiresAt: new Date(Date.now() - 1000) }).where(eq(emailConfirmationTokens.tokenHash, sha256(token)));
    await confirm(token).expect(400);
    await login(email).expect(403);
  });

  it("sends a new link only to an address waiting for one, at most every 5 minutes, and only the newest works", async () => {
    const { email } = account();
    await signUp(account(email));
    const { token: first } = await lastMail();

    const replies = await Promise.all([email, `${uniq()}@nobody.dev`].map(resend));
    expect(replies[1].body).toEqual(replies[0].body);
    await settle();
    expect(sendMail).not.toHaveBeenCalled(); // the sign-up's link is under 5 minutes old

    const user = await userOf(email);
    await db.update(emailConfirmationTokens).set({ createdAt: new Date(Date.now() - 6 * 60_000) }).where(eq(emailConfirmationTokens.userId, user.id));
    await resend(email);
    const { mail, token: second } = await lastMail();
    expect(mail.to).toBe(email);
    await confirm(first).expect(400);
    await confirm(second).expect(204);

    await db.update(emailConfirmationTokens).set({ createdAt: new Date(Date.now() - 6 * 60_000) }).where(eq(emailConfirmationTokens.userId, user.id));
    await resend(email);
    await settle();
    expect(sendMail).not.toHaveBeenCalled(); // already confirmed
  });

  it("counts a password reset as a confirmation: its link came by email too", async () => {
    const { email } = account();
    await signUp(account(email));
    await lastMail();
    await client().post(`${AUTH}/forgot-password`).send({ email }).expect(202);
    const { token } = await lastMail();
    await client().post(`${AUTH}/reset-password`).send({ token, password: "a brand new password" }).expect(204);
    await login(email, "a brand new password").expect(204);
  });
});
