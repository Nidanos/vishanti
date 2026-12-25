import { expect, test, type Page } from "@playwright/test";
import { placedLearner } from "./placed-learner";

// Team audit, 25 Dec 2026: consent, login length, an expired login, switching course, hints and the code editor.
test.describe.configure({ mode: "serial" });

test("sign-up asks for AI training and research separately, both off", async ({ page }) => {
  const sent: Array<{ aiTraining: boolean; research: boolean }> = [];
  await page.route("**/api/v1/auth/register", async (route) => {
    sent.push(route.request().postDataJSON());
    await route.fulfill({ status: 400, json: { success: false, error: { code: "TEST", message: "Not sent" } } }); // only what's asked matters here
  });
  await page.goto("/register");
  await page.getByLabel("Full name").fill("Consent Test");
  await page.getByLabel("Email address").fill("consent@test.dev");
  await page.getByLabel("Create password", { exact: true }).fill("correct horse battery 1A!");
  await page.getByLabel("Confirm password", { exact: true }).fill("correct horse battery 1A!");
  await page.getByLabel("Date of birth").fill("1995-05-05");
  await page.getByRole("checkbox").first().check();
  await page.getByRole("button", { name: /Optional data preferences/ }).click();
  const combinations = [[false, false], [true, false], [false, true], [true, true]];
  for (const [index, [aiTraining, research]] of combinations.entries()) {
    await page.getByRole("checkbox", { name: /^AI training/ }).setChecked(aiTraining);
    await page.getByRole("checkbox", { name: /^Research studies/ }).setChecked(research);
    await page.getByRole("button", { name: /Create Account/ }).click();
    await expect.poll(() => sent.length).toBe(index + 1);
    expect(sent[index]).toMatchObject({ aiTraining, research });
    await expect(page.getByRole("button", { name: /Create Account/ })).toBeEnabled();
  }
});

async function logIn(page: Page, learner: { email: string; password: string }, remember: boolean) {
  await page.getByLabel("Email address").fill(learner.email);
  await page.getByLabel("Password", { exact: true }).fill(learner.password);
  await page.getByRole("checkbox", { name: "Remember me" }).setChecked(remember);
  await page.getByLabel("Password", { exact: true }).press("Enter");
}
const loginCookie = async (page: Page) => (await page.context().cookies()).find(({ name }) => name === "rt");

test("an expired login keeps the answer, says so, and comes back to the same page", async ({ page, baseURL }) => {
  const learner = await placedLearner(page, baseURL!, ["cpp-basics"]);
  await page.goto("/practice");
  const answer = page.getByPlaceholder("Type the predicted output…");
  await answer.fill("my unsent answer");

  // No answer from the server isn't an expired login: the learner stays where they are.
  await page.context().clearCookies({ name: "at" });
  await page.route("**/api/v1/auth/refresh", (route) => route.abort());
  await page.getByRole("button", { name: "Need a Hint" }).click();
  await expect(page.getByRole("dialog", { name: "Hint" }).getByText(/Couldn't reach Vishanti/)).toBeVisible();
  await page.getByRole("button", { name: "Close hint drawer" }).click();
  await expect(answer).toHaveValue("my unsent answer");
  await page.unroute("**/api/v1/auth/refresh");

  await page.context().clearCookies();
  await page.getByRole("button", { name: "Need a Hint" }).click();
  await page.waitForURL("**/login");
  await expect(page.getByText("Your session expired. Log in to carry on where you were.")).toBeVisible();

  await logIn(page, learner, false);
  await page.waitForURL("**/practice");
  await expect(answer).toHaveValue("my unsent answer");
  expect((await loginCookie(page))!.expires).toBe(-1); // gone when the browser closes

  await page.getByRole("button", { name: "User menu" }).click();
  await page.getByRole("button", { name: "Log out" }).click();
  await page.waitForURL("**/login");
  await expect(page.getByText("Your session expired", { exact: false })).toHaveCount(0);
  expect(await page.evaluate(() => Object.keys(sessionStorage).filter((key) => key.startsWith("vishanti-draft")))).toEqual([]);
  await logIn(page, learner, true);
  await page.waitForURL("**/dashboard"); // they chose to leave, so no way back to the old page
  expect((await loginCookie(page))!.expires * 1000).toBeGreaterThan(Date.now() + 29 * 86_400_000);
});

test("switches between C++ and DSA on the Account page, without a retake", async ({ page, baseURL }) => {
  await placedLearner(page, baseURL!, ["cpp-basics", "dsa"]);
  const onCourse = async (title: string) => {
    await page.goto("/dashboard");
    await expect(page.getByText(`Continue your ${title} journey`, { exact: false })).toBeVisible();
    await page.goto("/account");
  };
  await onCourse("Data Structures and Algorithms");
  await page.getByRole("button", { name: "Switch to C++ Basics" }).click();
  await expect(page.getByRole("button", { name: "Switch to Data Structures and Algorithms" })).toBeVisible();
  await onCourse("C++ Basics");
  await page.getByRole("button", { name: "Switch to Data Structures and Algorithms" }).click();
  await expect(page.getByRole("button", { name: "Switch to C++ Basics" })).toBeVisible();
  await onCourse("Data Structures and Algorithms");
});

test("Courses has a card for each course: continue, switch, or start with its placement test", async ({ page, baseURL }) => {
  await placedLearner(page, baseURL!, ["cpp-basics"]);
  await page.goto("/courses");
  const card = (title: string) => page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: title, exact: true }) });
  await expect(card("C++ Basics")).toContainText("Current course");
  await expect(card("C++ Basics").getByRole("link", { name: "Continue C++" })).toHaveAttribute("href", "/learn");
  await expect(card("Build your own course").getByRole("link", { name: "Build from a video" })).toHaveAttribute("href", "/courses/video");
  await card("Data Structures and Algorithms").getByRole("link", { name: "Start DSA" }).click();
  await expect(page.getByRole("radio", { name: /Data Structures and Algorithms/ })).toBeChecked();

  await placedLearner(page, baseURL!, ["cpp-basics", "dsa"]); // a second learner, now signed in instead
  await page.goto("/courses");
  await expect(card("Data Structures and Algorithms")).toContainText("Current course");
  await card("C++ Basics").getByRole("button", { name: "Switch to C++" }).click();
  await page.waitForURL("**/learn");
  await page.goto("/courses");
  await expect(card("C++ Basics")).toContainText("Current course");
});

test("code practice: the editor is our own, a draft and the hints survive a reload, and a text box stands in", async ({ page, baseURL }) => {
  const elsewhere: string[] = [];
  page.on("request", (request) => { if (/^https?:/.test(request.url()) && !request.url().startsWith(baseURL!)) elsewhere.push(request.url()); });
  await placedLearner(page, baseURL!, ["cpp-basics"], true);

  await page.goto("/practice");
  const editor = page.locator(".monaco-editor").first();
  await expect(editor).toBeVisible({ timeout: 30_000 });
  await expect(page.locator(".monaco-editor .mtk6, .monaco-editor .mtk8").first()).toBeVisible(); // C++ colours: the language loaded too
  await editor.click();
  await page.keyboard.press("Control+Home");
  await page.keyboard.type("// my draft\n");

  let hintRequests = 0;
  page.on("request", (request) => { if (request.method() === "POST" && request.url().endsWith("/hints")) hintRequests += 1; });
  const drawer = page.getByRole("dialog", { name: "Hint" });
  await page.getByRole("button", { name: "Need a Hint" }).click();
  await expect(drawer.getByText(/^Level 1 \/ \d$/)).toBeVisible({ timeout: 30_000 });
  await page.reload();
  await expect(page.locator(".view-lines").getByText("// my draft")).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Need a Hint" }).click();
  await expect(drawer.getByText(/^Level 1 \/ \d$/)).toBeVisible();
  expect(hintRequests).toBe(1);
  expect(elsewhere).toEqual([]);

  // Without the editor's files (its script is the only one over 3 MB), the plain text box has the same code.
  let blocked = 0;
  await page.route("**/_next/static/**/*.js", async (route) => {
    const response = await route.fetch();
    if ((await response.body()).length > 3_000_000) { await route.abort(); blocked += 1; }
    else await route.fulfill({ response });
  });
  await page.reload();
  await expect.poll(() => blocked, { timeout: 30_000 }).toBeGreaterThan(0);
  const box = page.getByRole("textbox", { name: "Your code" });
  await expect(box).toHaveValue(/^\/\/ my draft/);
  await box.press("Control+Home");
  await box.pressSequentially("// typed in the box\n");
  await expect(page.getByRole("button", { name: "Submit", exact: true })).toBeEnabled();
  await expect(page.locator(".monaco-editor")).toHaveCount(0);
  await page.unrouteAll({ behavior: "ignoreErrors" });
});
