import { env } from "../../../config/env.js";
import type { TutorOutline, TutorStep } from "../../../infrastructure/database/schema/index.js";
import { AppError } from "../../../shared/errors/app-error.js";
import { getSkill, getAncestorNames } from "../../m2_skills/services/skills.service.js";
import { getLesson } from "../../m6_exercises/services/lessons.service.js";
import { reuseKeyFor } from "../../../shared/language.js";
import * as repo from "../repositories/tutor.repository.js";
import { askTutor } from "./ask-tutor.js";
import { after, type Next } from "./tutor-flow.js";
import { ideasIn, toReview } from "./tutor-memory.js";
import { choosesSteps, codeProblem, outlinePrompt, outlineSchema, type PromptInput, replySchema, type SkillTopic, TOPIC_SYSTEM, topicKey, topicPrompt, topicSchema, TUTOR_PROMPT_VERSION, tutorPrompt, tutorSystem } from "./tutor-prompt.js";

const COURSE_LANGUAGE = { code: "cpp", name: "C++" }; // every course is in C++ for now
const REMEMBERED = 12; // ideas from earlier sessions the tutor is told about

// Closed to learners until the pilot is over (ADR-0028); admins can always try it.
export const tutorOpenFor = (role: string) => env.TUTOR_OPEN === "true" || role === "ADMIN";

const notFound = () => new AppError(404, "TUTOR_SESSION_NOT_FOUND", "Session not found");
const unstarted = (steps: { title: string; idea: string }[]): TutorStep[] => steps.map(({ title, idea }) => ({ title, idea, state: "todo" }));

// GET /tutor/sessions: the learner's sessions, what the tutor has seen them understand, and how much is due for review.
export async function overview(userId: string) {
  const sessions = await repo.listSessions(userId);
  const ideas = ideasIn(sessions);
  return {
    sessions: sessions.map(({ id, goal, language, phase, createdAt }) => ({ id, goal, language, phase, createdAt })),
    ideas: ideas.map(({ title, idea, state, dueAt }) => ({ title, idea, state, dueAt })),
    toReview: toReview(ideas).length,
  };
}

export async function getSession(userId: string, id: string) {
  const session = await repo.findSession(userId, id);
  if (!session) throw notFound();
  const { goal, skillId, language, phase, position, outline } = session;
  // What a step teaches stays hidden until it is taught: the learner is about to predict it.
  const plan = session.plan.map((s) => (s.state === "todo" ? { ...s, idea: "" } : s));
  const turns = session.turns.map(({ seq, phase, step, feedback, bodyMd, question, options, answer, confidence, thinking }) => ({ seq, phase, step, feedback, bodyMd, question, options, answer, confidence, thinking }));
  return { id, goal, skillId, language, phase, position, plan, turns, nextGoals: phase === "done" && outline && !skillId ? outline.nextGoals : [] }; // after a skill comes its practice
}

// One call to the learner's AI: it judges the last answer and writes the next turn. Nothing is saved when it fails,
// so the learner's answer can simply be sent again.
async function nextTurn(userId: string, ref: string, input: PromptInput) {
  const choosing = choosesSteps(input) ? input.outline : undefined;
  const placeAfter = (understood: boolean) => (understood ? input.ifUnderstood : input.ifNot);
  const schema = replySchema(choosing)
    .refine((r) => placeAfter(r.understood).phase === "done" || r.question.trim(), { path: ["question"], error: "ask one question" })
    .superRefine((r, ctx) => {
      const message = codeProblem([r.feedback, r.bodyMd, r.question, ...r.options].join("\n"));
      if (message) ctx.addIssue({ code: "custom", path: ["bodyMd"], message });
    });
  const { understood, skip, ...words } = await askTutor(userId, { system: tutorSystem(input.language), prompt: tutorPrompt(input), schema, ref });
  const next = placeAfter(understood);
  const plan = choosing ? unstarted(choosing.steps.filter((_, i) => !skip?.includes(i + 1))) : next.plan;
  return { words, next: { ...next, plan } };
}

// The topic's outline: the one already written for it, or a new one (ADR-0029).
async function outlineFor(userId: string, goal: string, language: string): Promise<{ reuseKey: string; outline: TutorOutline }> {
  const { topic } = await askTutor(userId, { system: TOPIC_SYSTEM, prompt: topicPrompt(goal), schema: topicSchema, ref: userId });
  return sharedOutline(userId, language, topicKey(topic), topic);
}

async function sharedOutline(userId: string, language: string, about: string, topic: string, skill?: SkillTopic) {
  const reuseKey = reuseKeyFor(TUTOR_PROMPT_VERSION, language, about);
  const outline = (await repo.findOutline(reuseKey)) ?? (await askTutor(userId, { system: tutorSystem(language), prompt: outlinePrompt(topic, skill), schema: outlineSchema, ref: userId, thinking: "medium" }));
  return { reuseKey, outline };
}

export async function startSession(userId: string, goal: string, language: string) {
  const { reuseKey, outline } = await outlineFor(userId, goal, language);
  return getSession(userId, await repo.createSession({ userId, goal, language, reuseKey, outline }, { ...outline.opening, feedback: "", phase: "probe", step: null }));
}

// GET /tutor/skills/:skillId: the latest session on a skill of the path, to carry on in its lesson or its practice.
export async function skillSession(userId: string, skillId: string) {
  const latest = await repo.latestOnSkill(userId, skillId);
  return latest ? getSession(userId, latest.id) : null;
}

// POST /tutor/skills/:skillId (ADR-0030): that session if it isn't finished, else a new one. The outline follows the course's
// reviewed lesson, so the tutor teaches what the lesson and the exercises do.
export async function startSkill(userId: string, skillId: string, language: string) {
  const skill = await getSkill(skillId);
  const latest = await repo.latestOnSkill(userId, skillId);
  if (latest && latest.phase !== "done") return getSession(userId, latest.id);
  const [{ level, lesson }, mayUse] = await Promise.all([getLesson(userId, skillId, COURSE_LANGUAGE.code), getAncestorNames(skillId, COURSE_LANGUAGE.code)]);
  const topic = `${skill.name} in ${COURSE_LANGUAGE.name}`;
  const { reuseKey, outline } = await sharedOutline(userId, language, `skill ${skillId} ${level}`, topic, { name: skill.name, courseLanguage: COURSE_LANGUAGE.name, lessonMd: lesson?.explanationMd, mayUse });
  return getSession(userId, await repo.createSession({ userId, skillId, goal: topic, language, reuseKey, outline }, { ...outline.opening, feedback: "", phase: "probe", step: null }));
}

// POST /tutor/reviews: a practice problem for each idea that is due, and no teaching unless they ask for it with a new goal.
export async function startReview(userId: string) {
  const ideas = toReview(ideasIn(await repo.listSessions(userId)));
  if (!ideas.length) throw new AppError(409, "NOTHING_TO_REVIEW", "Nothing is due for review yet");
  const [{ language }] = ideas;
  const goal = `Review: ${ideas.map((i) => i.title).join(", ")}`;
  const plan = unstarted(ideas);
  const first: Next = { phase: "practice", position: 0, tries: 0, plan, step: 0 };
  const { words } = await nextTurn(userId, userId, { language, goal, known: [], turns: [], ifUnderstood: first, ifNot: first });
  return getSession(userId, await repo.createSession({ userId, goal, language, phase: "practice", plan }, { ...words, feedback: "", phase: "practice", step: 0 }));
}

type Answer = { turn: number; answer: string; confidence: "guess" | "unsure" | "sure"; thinking?: string };

export async function answerTurn(userId: string, id: string, { turn, thinking, ...given }: Answer) {
  const session = await repo.findSession(userId, id);
  if (!session) throw notFound();
  const alreadyAnswered = () => new AppError(409, "TURN_ALREADY_ANSWERED", "This question was already answered. Reload the page to carry on.");
  const last = session.turns.at(-1)!;
  if (last.seq !== turn || session.phase === "done") throw alreadyAnswered();

  const answer = { ...given, thinking: thinking || null };
  const practised = session.turns.filter((t) => t.phase === "practice").map((t) => t.step!);
  const [ifUnderstood, ifNot] = [after(session, true, practised), after(session, false, practised)];
  const { words, next } = await nextTurn(userId, id, {
    language: session.language,
    goal: session.goal,
    known: ideasIn((await repo.listSessions(userId)).filter((s) => s.id !== id)).slice(0, REMEMBERED),
    turns: [...session.turns.slice(0, -1), { ...last, ...answer }],
    ifUnderstood,
    ifNot,
    outline: (!session.plan.length && session.outline) || undefined,
  });
  const { step, ...place } = next;
  if (!(await repo.saveAnswer(id, turn, answer, place, { ...words, phase: next.phase, step }))) throw alreadyAnswered();
  return getSession(userId, id);
}

export async function removeSession(userId: string, id: string) {
  if (!(await repo.deleteSession(userId, id))) throw notFound();
}

// For M1 (DPDP): every session goes with the account, since it is the learner's own words.
export const learnerTutoring = repo.learnerSessions;
export const eraseTutoring = repo.eraseLearner;
