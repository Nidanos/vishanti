import { index, integer, jsonb, pgEnum, pgTable, primaryKey, text, uuid } from "drizzle-orm/pg-core";
import { createdAt, id, tz, written } from "./columns.js";
import { users } from "./identity.js";

export const guidedStatus = pgEnum("guided_status", ["drafting", "ready", "failed"]);

export type QuizQuestion = { question: string; options: string[]; answer: number; explanation: string };
// startSeconds: where the module starts in the source video, when there is one.
export type GuidedModule = { title: string; bodyMd: string; startSeconds: number | null; quiz: QuizQuestion[] };

// Guided courses (ADR-0027): short modules to read, each with a quiz, drafted by the learner's own AI from a video
// and private to them.
export const guidedCourses = pgTable(
  "guided_courses",
  {
    id: id(),
    ownerId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    title: text().notNull(),
    summary: text().notNull().default(""),
    sourceUrl: text().notNull(),
    status: guidedStatus().notNull().default("drafting"),
    failReason: text(),
    ...written,
    modules: jsonb().$type<GuidedModule[]>().notNull().default([]),
    createdAt: createdAt(),
  },
  (t) => [index().on(t.ownerId, t.createdAt), index().on(t.reuseKey)],
);

// A finished module and its latest quiz score. Never mastery evidence: a quiz isn't code we graded.
export const guidedProgress = pgTable(
  "guided_progress",
  {
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    courseId: uuid().notNull().references(() => guidedCourses.id, { onDelete: "cascade" }),
    module: integer().notNull(),
    correct: integer().notNull(),
    total: integer().notNull(),
    completedAt: tz().notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.courseId, t.module] })],
);
