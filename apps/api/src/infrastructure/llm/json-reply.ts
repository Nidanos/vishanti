import type { z } from "zod";

// A model's JSON reply, checked against its schema, or why it was rejected (sent back for the next try).
// Not every provider honours a JSON-only request, so a code fence around it is accepted.
export function parseReply<T>(text: string, schema: z.ZodType<T>): { value: T } | { reason: string } {
  let json: unknown;
  try {
    json = JSON.parse(text.trim().replace(/^```(?:json)?\s*|\s*```$/g, ""));
  } catch {
    return { reason: "the reply wasn't valid JSON" };
  }
  const parsed = schema.safeParse(json);
  if (parsed.success) return { value: parsed.data };
  return { reason: parsed.error.issues.slice(0, 5).map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
}
