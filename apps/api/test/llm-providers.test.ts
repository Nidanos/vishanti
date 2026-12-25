import { desc } from "drizzle-orm";
import { afterEach, describe, expect, it, vi } from "vitest";
import { db } from "../src/infrastructure/database/index.js";
import { llmCalls } from "../src/infrastructure/database/schema/index.js";
import { generateWaiting, LlmBusy, LlmKeyRefused, type LlmRequest } from "../src/infrastructure/llm/llm-provider.js";
import { providerFor } from "../src/infrastructure/llm/providers.js";

const KEY = "sk-test-0123456789abcdef";
const REQUEST: LlmRequest = { purpose: "hint", model: "some-model", promptVersion: "test", system: "Be brief.", prompt: "Hint, please.", maxOutputTokens: 100 };

// One faked reply from the provider; returns the request the adapter sent.
function providerReplies(status: number, body: object, headers?: Record<string, string>) {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify(body), { status, headers }));
  vi.stubGlobal("fetch", fetchMock);
  return () => {
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    return { url, headers: init.headers as Record<string, string>, body: JSON.parse(String(init.body)) };
  };
}
const lastCall = async () => (await db.select().from(llmCalls).orderBy(desc(llmCalls.id)).limit(1))[0];

afterEach(() => vi.unstubAllGlobals());

describe("a learner's own provider (ADR-0025)", () => {
  it("Gemini: watches a video by its link, and a private one doesn't cost the learner their key (ADR-0027)", async () => {
    const VIDEO = { ...REQUEST, videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" };
    const sent = providerReplies(200, { candidates: [{ content: { parts: [{ text: "ok" }] } }] });
    await providerFor("gemini", KEY).generate(VIDEO);
    expect(sent().body.contents[0].parts).toEqual([{ fileData: { fileUri: VIDEO.videoUrl } }, { text: REQUEST.prompt }]);

    const forbidden = { error: { message: "The caller does not have permission" } };
    providerReplies(403, forbidden);
    await expect(providerFor("gemini", KEY).generate(VIDEO)).rejects.not.toBeInstanceOf(LlmKeyRefused);
    providerReplies(403, forbidden);
    await expect(providerFor("gemini", KEY).generate(REQUEST)).rejects.toBeInstanceOf(LlmKeyRefused);
  });
  it("OpenAI: sends the chat request to its fixed address, and logs the call as theirs, at no cost to us", async () => {
    const sent = providerReplies(200, { choices: [{ message: { content: "Look at the loop." } }], usage: { prompt_tokens: 12, completion_tokens: 5 } });
    expect((await providerFor("openai", KEY).generate(REQUEST)).text).toBe("Look at the loop.");
    const { url, headers, body } = sent();
    expect(url).toBe("https://api.openai.com/v1/chat/completions");
    expect(headers.Authorization).toBe(`Bearer ${KEY}`);
    expect(body).toMatchObject({ model: "some-model", max_completion_tokens: 100, messages: [{ role: "system" }, { role: "user", content: "Hint, please." }] });
    expect(await lastCall()).toMatchObject({ paidBy: "learner", estCostInr: "0.0000", inputTokens: 12, outputTokens: 5, status: "ok" });
  });

  it("OpenRouter: the same request shape at its own address", async () => {
    const sent = providerReplies(200, { choices: [{ message: { content: "ok" } }] });
    await providerFor("openrouter", KEY).generate(REQUEST);
    expect(sent()).toMatchObject({ url: "https://openrouter.ai/api/v1/chat/completions", body: { max_tokens: 100 } });
  });

  it("Groq: keeps the reply's allowance inside its free limit, and hands back JSON it rejected itself (ADR-0029)", async () => {
    const sent = providerReplies(200, { choices: [{ message: { content: "{}" } }] });
    await providerFor("groq", KEY).generate({ ...REQUEST, model: "openai/gpt-oss-120b", maxOutputTokens: 16_000, jsonSchema: {} });
    expect(sent()).toMatchObject({ url: "https://api.groq.com/openai/v1/chat/completions", body: { max_completion_tokens: 3_000, reasoning_effort: "low", response_format: { type: "json_object" } } });

    const hint = providerReplies(200, { choices: [{ message: { content: "ok" } }] });
    await providerFor("groq", KEY).generate({ ...REQUEST, model: "openai/gpt-oss-120b" });
    expect(hint().body.max_completion_tokens).toBe(800); // room to think, or a short hint comes back empty

    const plain = providerReplies(200, { choices: [{ message: { content: "ok" } }] });
    await providerFor("groq", KEY).generate(REQUEST);
    expect(plain().body).not.toHaveProperty("reasoning_effort"); // other models refuse it

    providerReplies(400, { error: { message: "Failed to generate JSON", code: "json_validate_failed", failed_generation: "{oops" } });
    expect((await providerFor("groq", KEY).generate(REQUEST)).text).toBe("{oops");
  });

  it("asks for the same answer to the same question only where the provider accepts it", async () => {
    const steady = { ...REQUEST, steady: true };
    const reply = { choices: [{ message: { content: "ok" } }], candidates: [{ content: { parts: [{ text: "ok" }] } }] };
    const bodyFor = async (provider: Parameters<typeof providerFor>[0], req: LlmRequest) => {
      const sent = providerReplies(200, reply);
      await providerFor(provider, KEY).generate(req);
      return sent().body;
    };
    expect(await bodyFor("groq", steady)).toMatchObject({ seed: 1, temperature: 0.2 });
    expect((await bodyFor("gemini", steady)).generationConfig).toMatchObject({ seed: 1 });
    expect(await bodyFor("openai", steady)).not.toHaveProperty("temperature");
    expect(await bodyFor("groq", REQUEST)).not.toHaveProperty("seed");
  });

  it("a rate limit says how long to wait, and a short one is waited out", async () => {
    providerReplies(429, { error: { message: "Rate limit reached" } }, { "retry-after": "7" });
    await expect(providerFor("groq", KEY).generate(REQUEST)).rejects.toMatchObject({ constructor: LlmBusy, retryAfterSeconds: 7 });
    providerReplies(429, { error: { message: "Quota", details: [{ retryDelay: "34.5s" }] } });
    await expect(providerFor("gemini", KEY).generate(REQUEST)).rejects.toMatchObject({ constructor: LlmBusy, retryAfterSeconds: 34.5 });

    const busy = new LlmBusy("busy", 0.01);
    const generate = vi.fn().mockRejectedValueOnce(busy).mockResolvedValueOnce({ text: "ok", callId: 1 });
    expect((await generateWaiting({ generate }, REQUEST, { waits: 1, maxSeconds: 1 })).text).toBe("ok");
    generate.mockRejectedValueOnce(new LlmBusy("busy", 5));
    await expect(generateWaiting({ generate }, REQUEST, { waits: 1, maxSeconds: 1 })).rejects.toBeInstanceOf(LlmBusy);
    expect(generate).toHaveBeenCalledTimes(3);
  });

  it("Gemini: the learner's key in the header, logged as theirs", async () => {
    const sent = providerReplies(200, { candidates: [{ content: { parts: [{ text: "Check the base case." }] } }], usageMetadata: { promptTokenCount: 9, candidatesTokenCount: 4 } });
    expect((await providerFor("gemini", KEY).generate(REQUEST)).text).toBe("Check the base case.");
    expect(sent().headers["x-goog-api-key"]).toBe(KEY);
    expect(await lastCall()).toMatchObject({ paidBy: "learner", estCostInr: "0.0000" });
  });

  it("a refused key says so, so it isn't tried again", async () => {
    providerReplies(401, { error: { message: `Incorrect API key provided: ${KEY}` } });
    await expect(providerFor("openai", KEY).generate(REQUEST)).rejects.toBeInstanceOf(LlmKeyRefused);
    providerReplies(400, { error: { message: "API key not valid.", details: [{ reason: "API_KEY_INVALID" }] } });
    await expect(providerFor("gemini", KEY).generate(REQUEST)).rejects.toBeInstanceOf(LlmKeyRefused);
  });

  it("never repeats the key in an error", async () => {
    providerReplies(429, { error: { message: `Quota exceeded for key ${KEY}` } });
    const err = await providerFor("openrouter", KEY).generate(REQUEST).catch((e: Error) => e);
    expect(String(err)).toContain("Quota exceeded");
    expect(String(err)).not.toContain(KEY);
  });
});
