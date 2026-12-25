import { Router } from "express";
import { authenticate } from "../../../shared/middlewares/authenticate.js";
import { tutorByUser } from "../../../shared/middlewares/rate-limit.js";
import { answer, list, remove, requireTutorOpen, review, show, showSkill, start, startSkill } from "../controllers/tutor.controller.js";

// The tutor (ADR-0028): any goal, taught one step at a time by the learner's own AI.
export const tutorRouter = Router()
  .use(authenticate, requireTutorOpen)
  .get("/sessions", list)
  .post("/sessions", tutorByUser, start)
  .get("/skills/:skillId", showSkill)
  .post("/skills/:skillId", tutorByUser, startSkill)
  .post("/reviews", tutorByUser, review)
  .get("/sessions/:id", show)
  .delete("/sessions/:id", remove)
  .post("/sessions/:id/answers", tutorByUser, answer);
