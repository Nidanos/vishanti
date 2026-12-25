import { logReply } from "./llm-log.js";
import { LlmBusy, LlmKeyRefused, type LlmProvider, type LlmRequest, redact, STEADY_SEED } from "./llm-provider.js";

const TIMEOUT_MS = 15_000;
const BUSY_SECONDS = 60; // when the reply names no wait: the limits are per minute
const THINKING_TOKENS = 700; // on top of what was asked: Groq's gpt-oss models always think first, and it counts
const STEADY = { seed: STEADY_SEED, temperature: 0.2 };

// Fixed addresses only: a learner never names the URL the server calls (ADR-0025, no SSRF).
// steady: the settings it accepts for one (OpenAI's reasoning models refuse a temperature).
// maxOutput: Groq counts the reply's allowance, used or not, in its 8,000 tokens a minute.
type Preset = { url: string; maxTokens: "max_tokens" | "max_completion_tokens"; steady?: object; maxOutput?: number };
const PRESETS = {
  openai: { url: "https://api.openai.com/v1/chat/completions", maxTokens: "max_completion_tokens" },
  openrouter: { url: "https://openrouter.ai/api/v1/chat/completions", maxTokens: "max_tokens", steady: STEADY },
  groq: { url: "https://api.groq.com/openai/v1/chat/completions", maxTokens: "max_completion_tokens", steady: STEADY, maxOutput: 3_000 },
} satisfies Record<string, Preset>;

type ChatResponse = {
  choices?: { message?: { content?: string | null }; finish_reason?: string }[];
  usage?: { prompt_tokens?: number; completion_tokens?: number };
  error?: { message?: string; code?: string; failed_generation?: string };
};

// The Chat Completions API, which OpenAI, OpenRouter and Groq all speak. A JSON reply is asked for without its schema,
// which not every model enforces: the caller checks the shape. Every call runs on the learner's own key: logged, at no cost to us.
export function openAiCompatible(preset: keyof typeof PRESETS, apiKey: string): LlmProvider {
  const { url, maxTokens, steady, maxOutput = Infinity }: Preset = PRESETS[preset];
  return {
    async generate(req: LlmRequest) {
      const thinks = preset === "groq" && req.model.startsWith("openai/gpt-oss");
      const startedAt = Date.now();
      const res = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        signal: AbortSignal.timeout(req.timeoutMs ?? TIMEOUT_MS),
        body: JSON.stringify({
          model: req.model,
          messages: [
            { role: "system", content: req.system },
            { role: "user", content: req.prompt },
          ],
          [maxTokens]: Math.min(req.maxOutputTokens + (thinks ? THINKING_TOKENS : 0), maxOutput),
          ...(req.steady && steady),
          ...(thinks && { reasoning_effort: req.thinking === "medium" ? "medium" : "low" }),
          ...(req.jsonSchema && { response_format: { type: "json_object" } }),
        }),
      });
      const body = (await res.json().catch(() => ({}))) as ChatResponse;
      const text = body.choices?.[0]?.message?.content ?? "";
      const status = !res.ok ? "error" : text ? "ok" : "blocked";
      const usage = body.usage ?? {};
      const callId = await logReply(req, startedAt, { status, inputTokens: usage.prompt_tokens ?? 0, outputTokens: usage.completion_tokens ?? 0, estCostInr: "0", paidBy: "learner" });
      if (res.status === 401 || res.status === 403) throw new LlmKeyRefused(`${preset} refused this key`);
      // Groq checks a JSON reply itself: a broken one goes back like any other, so the caller asks again.
      if (body.error?.code === "json_validate_failed") return { text: body.error.failed_generation ?? "", callId };
      const why = redact(`${preset} ${status}: ${body.error?.message ?? body.choices?.[0]?.finish_reason ?? `HTTP ${res.status}`}`, apiKey);
      if (res.status === 429) throw new LlmBusy(why, Number(res.headers.get("retry-after")) || BUSY_SECONDS);
      if (status !== "ok") throw new Error(why);
      return { text, callId };
    },
  };
}
