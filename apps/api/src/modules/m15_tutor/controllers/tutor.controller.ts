import type { RequestHandler } from "express";
import { z } from "zod";
import { AppError } from "../../../shared/errors/app-error.js";
import { ok } from "../../../shared/http/envelope.js";
import { languageField } from "../../../shared/language.js";
import * as tutor from "../services/tutor.service.js";

const sessionParams = z.object({ id: z.uuid() });
const goalBody = z.object({ goal: z.string().trim().min(3).max(300), language: languageField });
const answerBody = z.object({
  turn: z.number().int().min(0),
  answer: z.string().trim().min(1).max(4000),
  confidence: z.enum(["guess", "unsure", "sure"]),
  thinking: z.string().trim().max(2000).optional(),
});

export const requireTutorOpen: RequestHandler = (req, _res, next) =>
  next(tutor.tutorOpenFor(req.auth!.role) ? undefined : new AppError(404, "TUTOR_CLOSED", "The tutor isn't open yet"));

export const list: RequestHandler = async (req, res) => {
  res.json(ok(await tutor.overview(req.auth!.userId)));
};

export const show: RequestHandler = async (req, res) => {
  res.json(ok({ session: await tutor.getSession(req.auth!.userId, sessionParams.parse(req.params).id) }));
};

export const start: RequestHandler = async (req, res) => {
  const { goal, language } = goalBody.parse(req.body);
  res.status(201).json(ok({ session: await tutor.startSession(req.auth!.userId, goal, language) }));
};

const skillParams = z.object({ skillId: z.uuid() });
export const showSkill: RequestHandler = async (req, res) => {
  res.json(ok({ session: await tutor.skillSession(req.auth!.userId, skillParams.parse(req.params).skillId) }));
};

export const startSkill: RequestHandler = async (req, res) => {
  const { language } = z.object({ language: languageField }).parse(req.body);
  res.json(ok({ session: await tutor.startSkill(req.auth!.userId, skillParams.parse(req.params).skillId, language) }));
};

export const review: RequestHandler = async (req, res) => {
  res.status(201).json(ok({ session: await tutor.startReview(req.auth!.userId) }));
};

export const answer: RequestHandler = async (req, res) => {
  res.json(ok({ session: await tutor.answerTurn(req.auth!.userId, sessionParams.parse(req.params).id, answerBody.parse(req.body)) }));
};

export const remove: RequestHandler = async (req, res) => {
  await tutor.removeSession(req.auth!.userId, sessionParams.parse(req.params).id);
  res.status(204).end();
};
