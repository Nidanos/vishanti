import { useEffect, useState } from "react";
import type { AiKey } from "@ai-tutor/types";
import { errorMessage } from "@/lib/api/client";
import { getAiKey } from "./api";

/** The learner's AI key: undefined while loading, null when they have none. */
export function useAiKey() {
  const [aiKey, setAiKey] = useState<AiKey | null>();
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getAiKey().then((v) => { if (active) setAiKey(v.aiKey); }).catch((e: unknown) => {
      if (active) setError(errorMessage(e, "Couldn't check your AI key. Reload the page to try again."));
    });
    return () => { active = false; };
  }, []);

  return { aiKey, error };
}
