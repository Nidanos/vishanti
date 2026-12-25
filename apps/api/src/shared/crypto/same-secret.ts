import { createHash, timingSafeEqual } from "node:crypto";

const digest = (value: string) => createHash("sha256").update(value).digest();

// A check that a header carries this secret, in constant time: hashing first gives both sides the same length.
// Without a secret configured, nothing matches.
export function secretMatcher(secret: string | undefined) {
  const expected = secret ? digest(secret) : undefined;
  return (sent: unknown) => Boolean(expected && typeof sent === "string" && timingSafeEqual(digest(sent), expected));
}
