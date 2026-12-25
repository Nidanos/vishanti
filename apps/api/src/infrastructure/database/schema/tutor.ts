import { index, integer, jsonb, pgEnum, pgTable, text, unique, uuid } from "drizzle-orm/pg-core";
import { createdAt, id, timestamps, written } from "./columns.js";
import { skills } from "./curriculum.js";
import { users } from "./identity.js";

// Where a tutor session is (ADR-0028): find what they know, then predict and check each step, then practise.
export const tutorPhase = pgEnum("tutor_phase", ["probe", "predict", "check", "practice", "done"]);
export const tutorConfidence = pgEnum("tutor_confidence", ["guess", "unsure", "sure"]);

// idea: the one sentence the learner should end up believing, and why. Its state is what the tutor saw last.
export type TutorStep = { title: string; idea: string; state: "todo" | "solid" | "shaky" };

// How a topic is taught to everyone who asks for it in one language (ADR-0029). Each learner's plan is some of its steps.
export type TutorOpening = { bodyMd: string; question: string; options: string[] };
export type TutorOutline = { steps: { title: string; idea: string }[]; opening: TutorOpening; nextGoals: string[] };

// One goal, taught by the learner's own AI. The finished steps of every session are what the tutor remembers.
export const tutorSessions = pgTable(
  "tutor_sessions",
  {
    id: id(),
    userId: uuid().notNull().references(() => users.id, { onDelete: "cascade" }),
    skillId: uuid().references(() => skills.id), // set: opened inside this skill's lesson or practice (ADR-0030)
    goal: text().notNull(),
    phase: tutorPhase().notNull().default("probe"),
    position: integer().notNull().default(0), // which opening question, step or practice problem
    tries: integer().notNull().default(0), // explanations of this step that didn't land
    plan: jsonb().$type<TutorStep[]>().notNull().default([]),
    outline: jsonb().$type<TutorOutline>(), // null: a review of ideas from earlier sessions
    ...written,
    ...timestamps,
  },
  (t) => [index().on(t.userId, t.createdAt), index().on(t.reuseKey)],
);

// What the tutor wrote and asked, and what the learner answered. The last turn has no answer yet.
export const tutorTurns = pgTable(
  "tutor_turns",
  {
    id: id(),
    sessionId: uuid().notNull().references(() => tutorSessions.id, { onDelete: "cascade" }),
    seq: integer().notNull(),
    phase: tutorPhase().notNull(),
    step: integer(), // the plan's step it is about
    feedback: text().notNull(), // on the answer before
    bodyMd: text().notNull(),
    question: text().notNull(),
    options: jsonb().$type<string[]>().notNull(), // empty: the learner answers in their own words
    answer: text(),
    confidence: tutorConfidence(),
    thinking: text(),
    createdAt: createdAt(),
  },
  (t) => [unique("tutor_turns_seq_unique").on(t.sessionId, t.seq)],
);
