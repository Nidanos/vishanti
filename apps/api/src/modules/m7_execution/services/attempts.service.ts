import { getSkill } from "../../m2_skills/services/skills.service.js";
import { ensureEnrollment } from "../../m3_diagnostic/services/enrollments.service.js";
import { getStage } from "../../m12_scaffolding/services/scaffolding.service.js";
import * as repo from "../repositories/attempts.repository.js";

type Exercise = { id: string; skillId: string; languageCode: string };

// Returns the learner's attempt on this exercise, starting one if needed. A solved attempt is
// returned as is (the exercise is done); an abandoned one is replaced by a fresh attempt.
// replay starts a new attempt on a solved exercise; it is graded but never counts as mastery evidence,
// since the learner has seen the answer pass. The hint ceiling is copied from the skill's fade stage (ADR-0007).
export async function openAttempt(userId: string, exercise: Exercise, replay = false) {
  const latest = await repo.findLatestAttempt(userId, exercise.id);
  if (latest && latest.status !== "abandoned" && (!replay || latest.status === "active")) return latest;

  const skill = await getSkill(exercise.skillId);
  const { id: enrollmentId } = await ensureEnrollment(userId, skill.courseId, exercise.languageCode);
  const stage = await getStage({ userId, skillId: skill.id, languageCode: exercise.languageCode }, skill.courseId);
  const context = replay && (await repo.hasSolved(userId, exercise.id)) ? "replay" : "practice";
  await repo.insertAttempt({ userId, enrollmentId, exerciseId: exercise.id, context, hintCeiling: stage.maxHintLevel });
  return (await repo.findLatestAttempt(userId, exercise.id))!;
}

/** Returns solved and currently active exercise ID sets for locking/unlocking problem lists. */
export async function learnerExerciseStates(userId: string) {
  const rows = await repo.listAttempts(userId);
  const solved = new Set(rows.filter((a) => a.status === "solved").map((a) => a.exerciseId));
  const active = new Set(rows.filter((a) => a.status === "active").map((a) => a.exerciseId));
  return { solved, active };
}

// For M5: each exercise this learner has touched, and whether it's still open.
export async function attemptStatuses(userId: string) {
  return new Map((await repo.listAttempts(userId)).map((a) => [a.exerciseId, a.status === "active" ? "active" : "done"] as const));
}

// For M13: practice exercises with the lowest solve rate.
export const hardestExercises = repo.hardestExercises;

// For M8: the learner's latest attempt on this exercise (hints apply to an active one).
export const latestAttempt = repo.findLatestAttempt;
