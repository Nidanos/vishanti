import type { TutorStep } from "../../../infrastructure/database/schema/index.js";

// What the tutor remembers, and when to look at it again (ADR-0029). Pure: no LLM, no database.
const REVIEW_AFTER_DAYS = [1, 3, 7, 21, 60]; // by how many sessions in a row understood it
export const REVIEWED = 3; // ideas in one review session: one practice problem each
const DAY_MS = 86_400_000;

export type SeenPlan = { plan: TutorStep[]; language: string; updatedAt: Date };
export type Idea = TutorStep & { language: string; dueAt: Date };

// Every idea once, as it was seen last, the most recent first.
export function ideasIn(sessions: SeenPlan[]): Idea[] {
  const ideas = new Map<string, Idea & { streak: number }>();
  for (const { plan, language, updatedAt } of [...sessions].sort((a, b) => a.updatedAt.getTime() - b.updatedAt.getTime()))
    for (const step of plan) {
      if (step.state === "todo") continue;
      const streak = step.state === "solid" ? (ideas.get(step.idea)?.streak ?? 0) + 1 : 0;
      const days = REVIEW_AFTER_DAYS[Math.min(streak, REVIEW_AFTER_DAYS.length - 1)];
      ideas.delete(step.idea); // back in at the end, as the newest
      ideas.set(step.idea, { ...step, language, dueAt: new Date(updatedAt.getTime() + days * DAY_MS), streak });
    }
  return [...ideas.values()].reverse().map(({ streak: _streak, ...idea }) => idea);
}

// The ideas to review now: weak ones first, then the longest overdue, all in the first one's language.
export function toReview(ideas: Idea[], now = new Date()): Idea[] {
  const weak = (i: Idea) => (i.state === "shaky" ? 0 : 1);
  const due = ideas.filter((i) => i.dueAt <= now).sort((a, b) => weak(a) - weak(b) || a.dueAt.getTime() - b.dueAt.getTime());
  return due.filter((i) => i.language === due[0].language).slice(0, REVIEWED);
}
