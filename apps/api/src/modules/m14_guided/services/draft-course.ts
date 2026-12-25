import type { z } from "zod";
import { parseReply } from "../../../infrastructure/llm/json-reply.js";
import { generateWaiting, LlmBusy, LlmKeyRefused, type LlmRequest } from "../../../infrastructure/llm/llm-provider.js";
import type { GuidedJob } from "../../../infrastructure/queue/guided-queue.js";
import { type LiveTutor, liveTutorFor } from "../../m1_auth/services/ai-key.service.js";
import * as repo from "../repositories/guided.repository.js";
import { courseDraft, GUIDED_PROMPT_VERSION, guidedSystem, headingDraft, headingPrompt, jsonSchemaOf, moduleDraft, modulePrompt, transcriptParts, videoPrompt } from "./guided-draft.js";

const TRIES = 2; // each one is paid by the learner
const MAX_OUTPUT_TOKENS = 16_000;
const TIMEOUT_MS = 240_000; // watching a long video takes minutes
const WAITING = { waits: 3, maxSeconds: 90 }; // a free key's limit is per minute, and nobody is waiting on this page
const REASON_CHARS = 300;

class DraftRejected extends Error {}

// The worker's job: one video in, one course out, on the learner's own key. Always ends as ready or failed.
export async function draftCourse({ courseId, transcript }: GuidedJob) {
  const course = await repo.findDraft(courseId);
  if (!course) return; // deleted, or already done
  const tutor = await liveTutorFor(course.ownerId);
  if (!tutor) return void (await repo.failDraft(courseId, "Your AI key isn't working. Add it again on the Account page."));
  const ask = asker(tutor, courseId, course.language);
  try {
    if (!transcript) return void (await repo.finishDraft(courseId, await ask(courseDraft, videoPrompt, { videoUrl: course.sourceUrl })));

    // One part of the transcript at a time, each saved: a small model does it well, a free key's limit allows it, and
    // a restarted server carries on from the last module.
    const parts = transcriptParts(transcript);
    const modules = [...course.modules];
    for (const [i, part] of parts.entries()) {
      if (i < modules.length) continue;
      const earlier = modules.map((m) => m.title);
      modules.push(await ask(moduleDraft, (failure) => modulePrompt({ part, number: i + 1, of: parts.length, earlier }, failure)));
      if (!(await repo.saveModules(courseId, modules))) return; // deleted meanwhile
    }
    const heading = await ask(headingDraft, (failure) => headingPrompt(modules.map((m) => m.title), failure));
    await repo.finishDraft(courseId, { ...heading, modules });
  } catch (err) {
    await repo.failDraft(courseId, reasonFor(err, Boolean(transcript)).slice(0, REASON_CHARS));
  }
}

function reasonFor(err: unknown, withTranscript: boolean) {
  if (err instanceof DraftRejected) return "Your AI couldn't write a complete course from this video. Try again, or use a stronger model.";
  const said = `It said: ${err instanceof Error ? err.message : String(err)}`;
  if (err instanceof LlmBusy) return `Your AI key has reached its limit for now. Try again later. ${said}`;
  return `Your AI provider couldn't use this video. ${withTranscript ? "" : "Check that the video is public, or paste its transcript. "}${said}`;
}

// One question to the learner's AI, asked again once when the reply can't be used or the provider fails.
const asker = ({ llm, model }: LiveTutor, courseId: string, language: string) =>
  async <T>(schema: z.ZodType<T>, promptFor: (previousFailure?: string) => string, extra?: Pick<LlmRequest, "videoUrl">): Promise<T> => {
    let previousFailure: string | undefined;
    for (let i = 1; ; i++) {
      try {
        const { text } = await generateWaiting(llm, {
          purpose: "explanation",
          model,
          promptVersion: GUIDED_PROMPT_VERSION,
          system: guidedSystem(language),
          prompt: promptFor(previousFailure),
          ...extra,
          maxOutputTokens: MAX_OUTPUT_TOKENS,
          thinking: "low",
          steady: true,
          jsonSchema: jsonSchemaOf(schema),
          timeoutMs: TIMEOUT_MS,
          ref: { type: "guided_course", id: courseId },
        }, WAITING);
        const result = parseReply(text, schema);
        if ("value" in result) return result.value;
        previousFailure = result.reason;
        console.error(`Guided course ${courseId} rejected: ${result.reason}`);
        if (i >= TRIES) throw new DraftRejected(result.reason);
      } catch (err) {
        if (i >= TRIES || err instanceof LlmKeyRefused || err instanceof LlmBusy) throw err;
      }
    }
  };
