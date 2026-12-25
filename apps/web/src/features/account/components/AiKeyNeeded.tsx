import Link from "next/link";
import type { AiKey } from "@ai-tutor/types";

/** Shown in place of anything that runs on the learner's own AI key, until they have a working one. */
export default function AiKeyNeeded({ aiKey, why }: { aiKey: AiKey | null; why: string }) {
  return (
    <p className="mt-4 rounded-xl border border-indigo-400/20 bg-black/15 p-4 text-sm text-indigo-100">
      {aiKey ? "Your AI provider refused your key. " : `${why} `}
      <Link href="/account" className="font-semibold text-violet-300 underline">{aiKey ? "Replace your key" : "Add your AI key"}</Link>
    </p>
  );
}
