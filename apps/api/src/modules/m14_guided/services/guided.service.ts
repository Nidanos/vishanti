import { enqueueGuidedDraft } from "../../../infrastructure/queue/guided-queue.js";
import { AppError } from "../../../shared/errors/app-error.js";
import { keyView } from "../../m1_auth/services/ai-key.service.js";
import { reuseKeyFor } from "../../../shared/language.js";
import * as repo from "../repositories/guided.repository.js";
import { GUIDED_PROMPT_VERSION } from "./guided-draft.js";
import { youtubeVideoUrl } from "./youtube-url.js";

const notFound = () => new AppError(404, "COURSE_NOT_FOUND", "Course not found");

export const listCourses = repo.listCourses;

async function ownCourse(userId: string, id: string) {
  const course = await repo.findOwned(userId, id);
  if (!course) throw notFound();
  return course;
}

export async function getCourse(userId: string, id: string) {
  const { title, summary, sourceUrl, status, failReason, language, modules } = await ownCourse(userId, id);
  return { id, title, summary, sourceUrl, status, failReason, language, modules, progress: await repo.progressOn(userId, id) };
}

// Books a course to be drafted by the learner's own AI (ADR-0027). Only Gemini can watch a YouTube link itself;
// the other providers need the transcript. A course made from a link alone is reused: a transcript is the learner's own
// paste, so one made from it never reaches anyone else (ADR-0029).
export async function requestCourse(userId: string, { videoUrl, transcript, language }: { videoUrl: string; transcript?: string; language: string }) {
  const url = youtubeVideoUrl(videoUrl);
  if (!url) throw new AppError(422, "NOT_A_YOUTUBE_VIDEO", "That isn't a link to a YouTube video");
  const key = await keyView(userId);
  if (key?.status !== "ok") throw new AppError(422, "AI_KEY_NEEDED", "Add your AI key on the Account page first");
  const reuseKey = transcript ? null : reuseKeyFor(GUIDED_PROMPT_VERSION, language, url);
  const written = reuseKey && (await repo.findReusable(reuseKey, userId));
  if (written) return repo.insertCourse({ ownerId: userId, sourceUrl: url, language, reuseKey, status: "ready", ...written });
  if (!transcript && key.provider !== "gemini") throw new AppError(422, "TRANSCRIPT_NEEDED", "Your AI provider can't watch videos: paste the transcript too");
  const id = await repo.insertCourse({ ownerId: userId, sourceUrl: url, language, reuseKey });
  try {
    await enqueueGuidedDraft({ courseId: id, transcript });
  } catch (err) {
    await repo.deleteOwned(userId, id);
    throw err;
  }
  return id;
}

export async function removeCourse(userId: string, id: string) {
  if (!(await repo.deleteOwned(userId, id))) throw notFound();
}

export async function finishModule(userId: string, id: string, module: number, answers: number[]) {
  const quiz = (await ownCourse(userId, id)).modules[module]?.quiz;
  if (!quiz) throw new AppError(404, "MODULE_NOT_FOUND", "Module not found");
  if (answers.length !== quiz.length) throw new AppError(422, "ANSWERS_INCOMPLETE", "Answer every question first");
  const progress = { module, correct: quiz.filter((q, i) => q.answer === answers[i]).length, total: quiz.length };
  await repo.saveProgress({ userId, courseId: id, ...progress });
  return progress;
}

// For M1 (DPDP): the learner's own courses and progress always go with the account.
export const learnerGuided = async (userId: string) => ({ courses: await repo.learnerCourses(userId), progress: await repo.learnerProgress(userId) });
export const eraseGuided = repo.eraseLearner;
