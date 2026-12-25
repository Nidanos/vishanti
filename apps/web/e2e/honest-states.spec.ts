import { expect, test } from "@playwright/test";
import { FIRST_QUESTION, placedLearner } from "./placed-learner";

// What a learner is told when things aren't going well (team audit, 25 Dec 2026): blocked by another
// course, nothing solved yet, stuck before typing anything, or the checker is down.

test("a DSA learner without the C++ basics sees the same missing skills everywhere, and can open them", async ({ page, baseURL }) => {
  await placedLearner(page, baseURL!, ["dsa"]);

  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Finish your prerequisites" })).toBeVisible();
  const missing = (await page.getByText(/^Complete prerequisites: /).textContent())!.replace("Complete prerequisites: ", "").replace(/\.$/, "").split(", ");

  await page.goto("/session");
  await page.getByRole("button", { name: "Start studying" }).click();
  await expect(page.getByRole("heading", { name: "Finish your prerequisites first" })).toBeVisible();
  await expect(page.getByText("You have completed this course", { exact: false })).toHaveCount(0);
  for (const name of missing) await expect(page.getByRole("link", { name, exact: true })).toBeVisible();

  await page.goto("/learn");
  await expect(page.getByText(`This course opens after: ${missing.join(", ")}.`)).toBeVisible();
  await page.getByRole("button", { name: `Go to ${missing[0]}` }).click();
  await expect(page.getByRole("heading", { name: missing[0], level: 1 })).toBeVisible();
});

test("a new C++ learner starts at zero, can ask for a hint before typing, and isn't blamed when the checker is down", async ({ page, baseURL }) => {
  await placedLearner(page, baseURL!, ["cpp-basics"]);

  await page.goto("/learn");
  await expect(page.getByText("0 of 6 topics completed")).toBeVisible();
  await expect(page.getByText("Time Spent")).toHaveCount(0);

  await page.goto("/practice");
  await expect(page.getByText("Level 1 / 5")).toBeVisible();
  await page.getByRole("button", { name: "Need a Hint" }).click();
  await expect(page.getByRole("dialog", { name: "Hint" }).getByText(/^Level 1 \/ \d$/)).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Close hint drawer" }).click();
  await expect(page.locator('aside[aria-label="Hint"]')).toHaveAttribute("inert"); // closed: out of the keyboard's reach too

  // Only the verdict is swapped: the real grader answers, the page is told the checker failed, then told the truth.
  let down = true;
  await page.route("**/api/v1/submissions/*/result", async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    if (down && body.data.status === "completed") body.data = { ...body.data, verdict: "SE", testsPassed: 0, tests: [] };
    await route.fulfill({ response, json: body });
  });
  await page.getByRole("textbox").last().fill("not the output");
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await expect(page.getByRole("heading", { name: "We couldn't check your answer" })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Not quite", { exact: false })).toHaveCount(0);

  down = false;
  await page.getByRole("button", { name: "Check again" }).click();
  await expect(page.getByText("Wrong answer.")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Level 1 / 5").first()).toBeVisible(); // the hint drawer shows its own level
});

test("finishing the placement test early asks first, and says what it costs", async ({ page, baseURL }) => {
  await placedLearner(page, baseURL!, []);
  await page.goto("/diagnostic?course=cpp-basics");
  await page.getByRole("button", { name: /Continue to assessment/ }).click();
  await expect(page.getByText(FIRST_QUESTION.marker)).toBeVisible();

  let message = "";
  page.once("dialog", (dialog) => { message = dialog.message(); void dialog.dismiss(); });
  await page.getByRole("button", { name: "Finish assessment" }).click();
  expect(message).toContain("Finish now with 0 questions answered?");
  expect(message).toContain("You'll have 2 retakes left.");
  await page.reload(); // the break it offers: the test is still open, on the same question
  await page.getByRole("button", { name: /Continue to assessment/ }).click();
  await expect(page.getByText(FIRST_QUESTION.marker)).toBeVisible();

  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Finish assessment" }).click();
  await expect(page.getByRole("button", { name: "Retake the placement test (2 left)" })).toBeVisible({ timeout: 30_000 });
});

test("after Continue the address follows the exercise, and a solved one offers the next", async ({ page, baseURL }) => {
  await placedLearner(page, baseURL!, ["cpp-basics"]);
  await page.goto("/dashboard");
  await page.getByRole("button", { name: "Start practice" }).click();
  await page.waitForURL(/\/practice\/[\w-]+/);
  const solvedUrl = page.url();
  const title = page.getByRole("heading", { name: "What does it print? Hello World", level: 2 });
  await expect(title).toBeVisible();
  await page.getByPlaceholder("Type the predicted output…").fill("Hello World\n3");
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click({ timeout: 60_000 });

  await expect(page).not.toHaveURL(solvedUrl);
  const nextUrl = page.url();
  await expect(page.getByRole("button", { name: "Need a Hint" })).toBeEnabled();
  await page.reload();
  await expect(page.getByRole("button", { name: "Need a Hint" })).toBeEnabled();
  await expect(title).toHaveCount(0);
  await expect(page.getByText("You've already solved this exercise.")).toHaveCount(0);
  expect(page.url()).toBe(nextUrl);

  await page.goto(solvedUrl);
  await expect(page.getByText("You've already solved this exercise.")).toBeVisible();
  await page.getByRole("button", { name: "Go to the next one" }).click();
  await expect(page).toHaveURL(nextUrl);
  await expect(page.getByRole("button", { name: "Need a Hint" })).toBeEnabled();
});
