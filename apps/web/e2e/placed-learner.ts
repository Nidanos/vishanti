import { expect, type Page } from "@playwright/test";
import { execSync } from "node:child_process";
import { randomUUID } from "node:crypto";

// The first C++ placement question (seed: cpp-diagnostic-reading.ts, "Your first program"): its comments are the trap.
export const FIRST_QUESTION = { marker: 'std::cout << "Ready";', answer: "ReadyGo!\nA\nB\nDone" };

/** A confirmed, signed-in learner with a finished placement in each course, the last one being the current course.
 *  Nothing is answered, except the first C++ question with `answerFirst`: that skill then starts at level 2 (code). */
export async function placedLearner(page: Page, origin: string, courses: Array<"cpp-basics" | "dsa">, answerFirst = false) {
  const learner = { email: `placed-${randomUUID()}@test.dev`, password: `${randomUUID()}Aa1!` };
  const post = async (path: string, data: object) => {
    const response = await page.request.post(`/api/v1${path}`, { data, headers: { origin } }); // as a browser would: the API checks it
    expect(response.ok(), `${path}: ${response.status()}`).toBe(true);
    return response.status() === 204 ? undefined : (await response.json()).data;
  };
  await post("/auth/register", { ...learner, displayName: "Placed Learner", dateOfBirth: "1995-05-05", acceptTerms: true, acceptPrivacy: true });
  const link = execSync(`pnpm --filter @ai-tutor/api --silent user:confirm-link ${learner.email}`, { encoding: "utf8" });
  await post("/auth/confirm-email", { token: link.match(/#token=([\w-]+)/)![1] });
  await post("/auth/login", learner);
  for (const course of courses) {
    const { diagnostic } = await post("/diagnostic/start", { course, language: "cpp" });
    if (answerFirst && course === "cpp-basics") await post(`/diagnostic/${diagnostic.diagnosticId}/answers`, { itemId: diagnostic.question.itemId, answer: FIRST_QUESTION.answer });
    await post(`/diagnostic/${diagnostic.diagnosticId}/complete`, {});
  }
  return learner;
}
