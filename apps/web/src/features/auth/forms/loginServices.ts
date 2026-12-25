
import type { AuthUser } from "@ai-tutor/types";
import { api, ApiError } from "@/lib/api/client";

// Login waits for the link sent at sign-up: the form offers to send it again.
export class EmailNotConfirmedError extends Error {}

export async function loginUser(email: string, password: string, remember: boolean) {
  try {
    await api("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: email.trim(), password, remember }),
    });

    const result = await api<{ user: AuthUser }>("/auth/me");
    return result.user;
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.body.code === "INVALID_CREDENTIALS") {
        throw new Error("Incorrect email or password.");
      }
      if (error.body.code === "EMAIL_NOT_CONFIRMED") {
        throw new EmailNotConfirmedError("Confirm your email first: open the link we sent you when you signed up.");
      }
      throw new Error(error.body.message);
    }
    throw new Error("Unable to log in. Please try again.");
  }
}

export async function resendConfirmation(email: string) {
  const { message } = await api<{ message: string }>("/auth/resend-confirmation", {
    method: "POST",
    body: JSON.stringify({ email: email.trim() }),
  });
  return message;
}
