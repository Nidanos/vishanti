import { Router } from "express";
import { authenticate } from "../../../shared/middlewares/authenticate.js";
import { guidedDraftsByUser } from "../../../shared/middlewares/rate-limit.js";
import { create, finishModule, list, remove, show } from "../controllers/guided.controller.js";

// Guided courses (ADR-0027).
export const guidedRouter = Router()
  .get("/", authenticate, list)
  .post("/", authenticate, guidedDraftsByUser, create)
  .get("/:id", authenticate, show)
  .delete("/:id", authenticate, remove)
  .put("/:id/modules/:module", authenticate, finishModule);
