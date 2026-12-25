import type { z } from "zod";
import { parseReply } from "../../../infrastructure/llm/json-reply.js";
import { generateWaiting, LlmBusy, LlmKeyRefused, type LlmRequest } from "../../../infrastructure/llm/llm-provider.js";
import { AppError } from "../../../shared/errors/app-error.js";
import { liveTutorFor } from "../../m1_auth/services/ai-key.service.js";
import { jsonSchemaOf, TUTOR_PROMPT_VERSION } from "./tutor-prompt.js";

const TRIES = 2;
const TIMEOUT_MS = 40_000; // two tries and a wait stay under the website proxy's two minutes
const WAITING = { waits: 1, maxSeconds: 25 };
const MAX_OUTPUT_TOKENS = 4_000;
const REASON_CHARS = 300;

const unusable = "Your AI's answer couldn't be used. Try again, or choose a stronger model on the Account page.";
const failed = (message: string) => new AppError(502, "TUTOR_UNAVAILABLE", message.slice(0, REASON_CHARS));

type Question<T> = { system: string; prompt: (previousFailure?: string) => string; schema: z.ZodType<T>; ref: string; thinking?: LlmRequest["thinking"] };

// One question to the learner's own AI, asked again once when its reply can't be used. It throws what the learner is told.
export async function askTutor<T>(userId: string, { system, prompt, schema, ref, thinking = "low" }: Question<T>): Promise<T> {
  const tutor = await liveTutorFor(userId);
  if (!tutor) throw new AppError(422, "AI_KEY_NEEDED", "Add your AI key on the Account page first");
  let previousFailure: string | undefined;
  for (let i = 0; i < TRIES; i++) {
    let text: string;
    try {
      ({ text } = await generateWaiting(tutor.llm, {
        purpose: "explanation",
        model: tutor.model,
        promptVersion: TUTOR_PROMPT_VERSION,
        system,
        prompt: prompt(previousFailure),
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        thinking,
        steady: true,
        jsonSchema: jsonSchemaOf(schema),
        timeoutMs: TIMEOUT_MS,
        ref: { type: "tutor_session", id: ref },
      }, WAITING));
    } catch (err) {
      if (err instanceof LlmKeyRefused) throw new AppError(422, "AI_KEY_NEEDED", "Your AI provider refused your key. Replace it on the Account page.");
      if (err instanceof LlmBusy) throw failed(`Your AI key has reached its limit for now. Nothing you wrote is lost: send it again in ${waitFor(err.retryAfterSeconds)}.`);
      throw failed(`Your AI provider didn't answer. Try again in a minute. It said: ${err instanceof Error ? err.message : String(err)}`);
    }
    const parsed = parseReply(text, schema);
    if ("value" in parsed) return parsed.value;
    previousFailure = parsed.reason;
    console.error(`Tutor reply rejected: ${previousFailure}`);
  }
  throw failed(unusable);
}

const waitFor = (seconds: number) => (seconds < 90 ? "about a minute" : seconds < 5400 ? `about ${Math.ceil(seconds / 60)} minutes` : `about ${Math.ceil(seconds / 3600)} hours`);
