import { eq, sql } from "drizzle-orm";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import { db } from "../src/infrastructure/database/index.js";
import { diagnosticAttempts, enrollments } from "../src/infrastructure/database/schema/index.js";
import { bearerFor, createCourse, createUser } from "./helpers.js";

const DAY = 86_400_000;

// A learner placed in `older` two days ago and in `newer` yesterday, but not in `unplaced`.
async function placedLearner() {
  const [older, newer, unplaced] = [await createCourse(), await createCourse(), await createCourse()];
  const user = await createUser();
  const auth = await bearerFor(user.id);
  const place = async (courseId: string, completedAt: Date) => {
    const [enrollment] = await db
      .insert(enrollments)
      .values({ userId: user.id, courseId, languageCode: "cpp" })
      .onConflictDoUpdate({ target: [enrollments.userId, enrollments.courseId, enrollments.languageCode], set: { updatedAt: new Date() } })
      .returning();
    const attemptNo = 1 + (await db.$count(diagnosticAttempts, eq(diagnosticAttempts.enrollmentId, enrollment.id)));
    await db.insert(diagnosticAttempts).values({ enrollmentId: enrollment.id, attemptNo, status: "completed", completedAt });
  };
  await place(older.id, new Date(Date.now() - 2 * DAY));
  await place(newer.id, new Date(Date.now() - DAY));
  const me = async () => (await request(app).get("/api/v1/auth/me").set("Authorization", auth).expect(200)).body.data.user;
  const switchTo = (course: string, status = 204) => request(app).put("/api/v1/me/course").set("Authorization", auth).send({ course }).expect(status);
  return { older, newer, unplaced, auth, place, me, switchTo };
}

describe("PUT /me/course", () => {
  it("switches between placed courses and back, using no retake", async () => {
    const t = await placedLearner();
    expect(await t.me()).toMatchObject({ placementCourse: t.newer.slug, placedCourses: [t.newer.slug, t.older.slug] });
    await t.switchTo(t.older.slug);
    expect((await t.me()).placementCourse).toBe(t.older.slug);
    await t.switchTo(t.newer.slug);
    expect((await t.me()).placementCourse).toBe(t.newer.slug);
    expect(await db.$count(diagnosticAttempts, eq(diagnosticAttempts.enrollmentId, sql`any(select id from enrollments where course_id in (${t.older.id}, ${t.newer.id}))`))).toBe(2);
  });

  it("opens the course of a placement test finished after the switch", async () => {
    const t = await placedLearner();
    await t.switchTo(t.older.slug);
    await t.place(t.newer.id, new Date(Date.now() + 1000));
    expect((await t.me()).placementCourse).toBe(t.newer.slug);
  });

  it("ends the study session of the course being left", async () => {
    const t = await placedLearner();
    const session = (path: string) => request(app).get(`/api/v1/sessions${path}`).set("Authorization", t.auth).expect(200);
    await request(app).post("/api/v1/sessions").set("Authorization", t.auth).send({ course: t.newer.slug }).expect(200);
    await t.switchTo(t.older.slug);
    expect((await session("/active")).body.data.session).toBeNull();
  });

  it("asks for the placement test first, and 404s for an unknown course", async () => {
    const t = await placedLearner();
    expect((await t.switchTo(t.unplaced.slug, 409)).body.error.code).toBe("PLACEMENT_REQUIRED");
    await t.switchTo("no-such-course", 404);
    expect((await t.me()).placementCourse).toBe(t.newer.slug);
  });
});
