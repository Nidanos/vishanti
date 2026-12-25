import type { RequestHandler } from "express";
import { z } from "zod";
import { ok } from "../../../shared/http/envelope.js";
import { languageField } from "../../../shared/language.js";
import * as guided from "../services/guided.service.js";

const courseParams = z.object({ id: z.uuid() });
const moduleParams = courseParams.extend({ module: z.coerce.number().int().min(0).max(100) });
const courseBody = z.object({ videoUrl: z.string().min(5).max(500), transcript: z.string().trim().min(200).max(120_000).optional(), language: languageField });
const answersBody = z.object({ answers: z.array(z.number().int().min(0).max(10)).max(10) });

export const list: RequestHandler = async (req, res) => {
  res.json(ok({ courses: await guided.listCourses(req.auth!.userId) }));
};

export const show: RequestHandler = async (req, res) => {
  res.json(ok({ course: await guided.getCourse(req.auth!.userId, courseParams.parse(req.params).id) }));
};

// 202: the course is booked; the learner's AI writes it in the background.
export const create: RequestHandler = async (req, res) => {
  res.status(202).json(ok({ id: await guided.requestCourse(req.auth!.userId, courseBody.parse(req.body)) }));
};

export const remove: RequestHandler = async (req, res) => {
  await guided.removeCourse(req.auth!.userId, courseParams.parse(req.params).id);
  res.status(204).end();
};

export const finishModule: RequestHandler = async (req, res) => {
  const { id, module } = moduleParams.parse(req.params);
  res.json(ok({ progress: await guided.finishModule(req.auth!.userId, id, module, answersBody.parse(req.body).answers) }));
};
