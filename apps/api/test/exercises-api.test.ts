import { eq } from "drizzle-orm";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import { db } from "../src/infrastructure/database/index.js";
import {
  enrollments,
  exerciseAttempts,
  exercises,
  exerciseSecrets,
  exerciseTests,
  skillResources,
  skills,
  skillScaffolding,
} from "../src/infrastructure/database/schema/index.js";
import { addDefaultFadeSchedule, bearerFor, createCourse, createSkill, createUser, ensureLanguage, exerciseRow } from "./helpers.js";

// A verified practice exercise with a secret harness, one sample test and one hidden test.
async function verifiedExercise(status: "verified" | "draft" = "verified") {
  const course = await createCourse();
  await addDefaultFadeSchedule(course.id);
  const skill = await createSkill(course.id);
  const [exercise] = await db.insert(exercises).values({ ...exerciseRow(skill.id), status }).returning();
  await db.insert(exerciseSecrets).values({ exerciseId: exercise.id, harnessCode: "SECRET-HARNESS", referenceSolution: "SECRET-REF" });
  await db.insert(exerciseTests).values([
    { exerciseId: exercise.id, seq: 1, name: "Example", size: "small", visibility: "sample", input: "2 3", expectedOutput: "5" },
    { exerciseId: exercise.id, seq: 2, name: "Hidden", size: "small", visibility: "hidden", input: "HIDDEN-IN", expectedOutput: "HIDDEN-OUT" },
  ]);
  return exercise;
}

// Resolves to the response once the status matched.
const open = async (exerciseId: string, userId: string, status = 200) =>
  request(app).get(`/api/v1/exercises/${exerciseId}`).set("Authorization", await bearerFor(userId)).expect(status);

describe("GET /exercises/:id", () => {
  it("shows the exercise and its sample test, never secrets or hidden tests", async () => {
    const [exercise, user] = [await verifiedExercise(), await createUser()];
    const res = await open(exercise.id, user.id);
    expect(res.body.data.exercise).toMatchObject({ title: "Test", rung: 3, sampleTests: [{ seq: 1, input: "2 3", expectedOutput: "5" }] });
    expect(JSON.stringify(res.body)).not.toMatch(/SECRET|HIDDEN/);
  });

  it("shows what the skill is about and its active reading links for the exercise's language, in order", async () => {
    const [exercise, user] = [await verifiedExercise(), await createUser()];
    await ensureLanguage("python");
    await db.update(skills).set({ description: "Fixed-size sequences of values." }).where(eq(skills.id, exercise.skillId));
    const link = (title: string, values: Partial<typeof skillResources.$inferInsert>) =>
      ({ skillId: exercise.skillId, title, url: `https://example.test/${title}`, kind: "article" as const, ...values });
    await db.insert(skillResources).values([
      link("second", { position: 2 }),
      link("first", { position: 1, languageCode: "cpp" }),
      link("retired", { position: 0, isActive: false }),
      link("python-only", { position: 0, languageCode: "python" }),
    ]);

    const { skill } = (await open(exercise.id, user.id)).body.data.exercise;
    expect(skill.description).toBe("Fixed-size sequences of values.");
    expect(skill.resources).toEqual([
      { title: "first", url: "https://example.test/first", kind: "article" },
      { title: "second", url: "https://example.test/second", kind: "article" },
    ]);
  });

  it("starts one attempt, enrolling the learner and starting the skill at fade stage 1", async () => {
    const [exercise, user] = [await verifiedExercise(), await createUser()];
    const first = (await open(exercise.id, user.id)).body.data.attempt;
    const again = (await open(exercise.id, user.id)).body.data.attempt;
    expect(first).toMatchObject({ status: "active", hintLevel: 0, hintCeiling: 5, submissionCount: 0 });
    expect(again.id).toBe(first.id);

    const attempts = await db.select().from(exerciseAttempts).where(eq(exerciseAttempts.userId, user.id));
    expect(attempts).toHaveLength(1);
    expect(await db.select().from(enrollments).where(eq(enrollments.userId, user.id))).toHaveLength(1);
    const [stage] = await db.select().from(skillScaffolding).where(eq(skillScaffolding.userId, user.id));
    expect(stage.currentStage).toBe(1);
  });

  it("returns a solved attempt as solved instead of starting a new one", async () => {
    const [exercise, user] = [await verifiedExercise(), await createUser()];
    const { attempt } = (await open(exercise.id, user.id)).body.data;
    await db.update(exerciseAttempts).set({ status: "solved" }).where(eq(exerciseAttempts.id, attempt.id));
    expect((await open(exercise.id, user.id)).body.data.attempt).toMatchObject({ id: attempt.id, status: "solved" });
  });

  it("hides exercises that aren't verified", async () => {
    const [draft, user] = [await verifiedExercise("draft"), await createUser()];
    const res = await open(draft.id, user.id, 404);
    expect(res.body.error.code).toBe("EXERCISE_NOT_FOUND");
  });

  it("never shows a predict-the-output exercise's answer", async () => {
    const [exercise, user] = [await verifiedExercise(), await createUser()];
    await db.update(exercises).set({ rung: 1 }).where(eq(exercises.id, exercise.id));
    const res = await open(exercise.id, user.id);
    expect(res.body.data.exercise.sampleTests).toEqual([]);
  });

  it("never opens a placement-test exercise as practice", async () => {
    const [exercise, user] = [await verifiedExercise(), await createUser()];
    await db.update(exercises).set({ purpose: "diagnostic" }).where(eq(exercises.id, exercise.id));
    await open(exercise.id, user.id, 404);
  });
});

describe("GET /exercises?skill=", () => {
  // Three verified practice exercises (rungs 1–3) and a draft; the learner solved the first.
  async function ladder() {
    const course = await createCourse();
    await addDefaultFadeSchedule(course.id);
    const skill = await createSkill(course.id);
    const rows = await db
      .insert(exercises)
      .values([1, 2, 3].map((rung) => ({ ...exerciseRow(skill.id, rung), status: "verified" as const, title: `Rung ${rung}` })))
      .returning();
    await db.insert(exercises).values({ ...exerciseRow(skill.id, 4), title: "Draft" });
    const user = await createUser();
    const auth = await bearerFor(user.id);
    await request(app).get(`/api/v1/exercises/${rows[0].id}`).set("Authorization", auth).expect(200);
    await db.update(exerciseAttempts).set({ status: "solved" }).where(eq(exerciseAttempts.exerciseId, rows[0].id));
    const list = (path = `skill=${skill.slug}&course=${course.slug}&language=cpp`) =>
      request(app).get(`/api/v1/exercises?${path}`).set("Authorization", auth);
    return { rows, list, auth, query: `course=${course.slug}&language=cpp` };
  }

  it("lists a skill's verified exercises in rung order: solved ones completed, the next current, the rest locked", async () => {
    const { list } = await ladder();
    const { exercises: items } = (await list().expect(200)).body.data;
    expect(items.map((e: { title: string; status: string }) => [e.title, e.status])).toEqual([
      ["Rung 1", "completed"],
      ["Rung 2", "current"],
      ["Rung 3", "locked"],
    ]);
  });

  it("keeps an exercise the learner already opened as current, and refuses an unknown skill", async () => {
    const { rows, list, auth, query } = await ladder();
    await request(app).get(`/api/v1/exercises/${rows[2].id}`).set("Authorization", auth).expect(200);
    const statuses = (await list().expect(200)).body.data.exercises.map((e: { status: string }) => e.status);
    expect(statuses).toEqual(["completed", "locked", "current"]);
    expect((await list(`skill=no-such-skill&${query}`).expect(404)).body.error.code).toBe("SKILL_NOT_FOUND");
  });
});
