import { and, desc, eq, ne, sql } from "drizzle-orm";
import { db } from "../../../infrastructure/database/index.js";
import { guidedCourses, type GuidedModule, guidedProgress } from "../../../infrastructure/database/schema/index.js";

const owned = (userId: string, id: string) => and(eq(guidedCourses.id, id), eq(guidedCourses.ownerId, userId));
const ownedDraft = (id: string) => and(eq(guidedCourses.id, id), eq(guidedCourses.status, "drafting"));

// Counts only: the modules' text stays in the database.
export const listCourses = (userId: string) =>
  db
    .select({
      id: guidedCourses.id,
      title: guidedCourses.title,
      summary: guidedCourses.summary,
      sourceUrl: guidedCourses.sourceUrl,
      status: guidedCourses.status,
      failReason: guidedCourses.failReason,
      language: guidedCourses.language,
      moduleCount: sql<number>`jsonb_array_length(${guidedCourses.modules})`.mapWith(Number),
      doneCount: db.$count(guidedProgress, and(eq(guidedProgress.courseId, guidedCourses.id), eq(guidedProgress.userId, userId))),
    })
    .from(guidedCourses)
    .where(eq(guidedCourses.ownerId, userId))
    .orderBy(desc(guidedCourses.createdAt));

export const findOwned = async (userId: string, id: string) => (await db.select().from(guidedCourses).where(owned(userId, id)))[0];

export const progressOn = (userId: string, courseId: string) =>
  db
    .select({ module: guidedProgress.module, correct: guidedProgress.correct, total: guidedProgress.total })
    .from(guidedProgress)
    .where(and(eq(guidedProgress.userId, userId), eq(guidedProgress.courseId, courseId)))
    .orderBy(guidedProgress.module);

type NewCourse = Omit<typeof guidedCourses.$inferInsert, "title"> & { title?: string };
export const insertCourse = async (course: NewCourse) =>
  (await db.insert(guidedCourses).values({ title: "New video course", ...course }).returning({ id: guidedCourses.id }))[0].id;

// The same video in the same language, already written for someone else. Someone who has it and asks again wants a new one.
export async function findReusable(reuseKey: string, userId: string) {
  const same = and(eq(guidedCourses.reuseKey, reuseKey), eq(guidedCourses.status, "ready"));
  if (await db.$count(guidedCourses, and(same, eq(guidedCourses.ownerId, userId)))) return;
  const [course] = await db
    .select({ title: guidedCourses.title, summary: guidedCourses.summary, modules: guidedCourses.modules })
    .from(guidedCourses)
    .where(and(same, ne(guidedCourses.ownerId, userId)))
    .orderBy(desc(guidedCourses.createdAt))
    .limit(1);
  return course;
}

export const findDraft = async (id: string) => (await db.select().from(guidedCourses).where(ownedDraft(id)))[0];

// All three only while it is still drafting: a course the learner deleted meanwhile stays deleted.
export const finishDraft = (id: string, draft: Pick<typeof guidedCourses.$inferInsert, "title" | "summary" | "modules">) =>
  db.update(guidedCourses).set({ ...draft, status: "ready" }).where(ownedDraft(id));
export const saveModules = async (id: string, modules: GuidedModule[]) =>
  (await db.update(guidedCourses).set({ modules }).where(ownedDraft(id)).returning({ id: guidedCourses.id })).length > 0;
export const failDraft = (id: string, failReason: string) => db.update(guidedCourses).set({ status: "failed", failReason }).where(ownedDraft(id));

export const deleteOwned = async (userId: string, id: string) =>
  (await db.delete(guidedCourses).where(owned(userId, id)).returning({ id: guidedCourses.id })).length > 0;

export const saveProgress = (row: { userId: string; courseId: string; module: number; correct: number; total: number }) =>
  db
    .insert(guidedProgress)
    .values(row)
    .onConflictDoUpdate({
      target: [guidedProgress.userId, guidedProgress.courseId, guidedProgress.module],
      set: { correct: row.correct, total: row.total, completedAt: new Date() },
    });

// For M1 (DPDP access and erasure).
export const learnerCourses = (userId: string) => db.select().from(guidedCourses).where(eq(guidedCourses.ownerId, userId));
export const learnerProgress = (userId: string) => db.select().from(guidedProgress).where(eq(guidedProgress.userId, userId));
export async function eraseLearner(userId: string) {
  await db.delete(guidedProgress).where(eq(guidedProgress.userId, userId));
  await db.delete(guidedCourses).where(eq(guidedCourses.ownerId, userId));
}
