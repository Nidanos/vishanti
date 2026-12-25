import { setTimeout as sleep } from "node:timers/promises";
import type { llmPurpose } from "../database/schema/index.js";

// One door to any LLM (design §4), so the hint engine and generation never depend on a vendor.
export type LlmRequest = {
  purpose: (typeof llmPurpose.enumValues)[number];
  model: string;
  promptVersion: string;
  system: string;
  prompt: string;
  videoUrl?: string; // a public YouTube video to watch: Gemini only (ADR-0027)
  maxOutputTokens: number;
  thinking?: "minimal" | "low" | "medium"; // more thinking costs more; content that is kept gets "low", and what many learners share "medium" (default "minimal")
  jsonSchema?: object; // set: the reply is JSON matching this schema
  steady?: boolean; // the same request should get the same reply, as far as the provider can (ADR-0029)
  ref?: { type: string; id: string }; // what the call was for, kept in the cost log
  timeoutMs?: number; // long content (a lesson) takes longer than a hint
  // Content without any learner data may run before billing is on, on an explicit request only (ADR-0019).
  allowFreeTier?: boolean;
};

export const STEADY_SEED = 1; // any fixed number does

export type LlmResult = { text: string; callId: number };

export type LlmProvider = { generate(request: LlmRequest): Promise<LlmResult> };

// The provider refused the key itself (revoked, wrong, no access): calling again won't help (ADR-0025).
export class LlmKeyRefused extends Error {}

// Over the provider's rate limit: the same call works after a wait. Free plans count tokens per minute.
export class LlmBusy extends Error {
  constructor(message: string, readonly retryAfterSeconds: number) {
    super(message);
  }
}

// Asks again after the wait the provider names, when it is short enough to sit out.
export async function generateWaiting(llm: LlmProvider, request: LlmRequest, { waits, maxSeconds }: { waits: number; maxSeconds: number }): Promise<LlmResult> {
  for (let i = 0; ; i++) {
    try {
      return await llm.generate(request);
    } catch (err) {
      if (!(err instanceof LlmBusy) || i >= waits || err.retryAfterSeconds > maxSeconds) throw err;
      await sleep(err.retryAfterSeconds * 1000);
    }
  }
}

// A provider's error text can quote the key it was given; none of it leaves the server unredacted.
export const redact = (text: string, apiKey: string) => (apiKey ? text.replaceAll(apiKey, "[key]") : text);
