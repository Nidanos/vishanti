import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import LanguageField, { useLearningLanguage } from "@/components/ui/LanguageField";
import AiKeyNeeded from "@/features/account/components/AiKeyNeeded";
import { useAiKey } from "@/features/account/useAiKey";
import { errorMessage } from "@/lib/api/client";
import { startTutorSession } from "./api";

const MIN_GOAL = 3; // the API's limit: "SQL" is a goal

export default function GoalForm({ initialGoal }: { initialGoal: string }) {
  const router = useRouter();
  const { aiKey, error: keyError } = useAiKey();
  const { language, setLanguage, remember } = useLearningLanguage();
  const [goal, setGoal] = useState(initialGoal);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { session } = await startTutorSession(goal.trim(), language.trim());
      remember();
      router.push(`/tutor/${session.id}`);
    } catch (cause) {
      setError(errorMessage(cause, "Couldn't start the session. Please try again."));
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-blue-800/80 bg-gradient-to-br from-blue-950/90 to-indigo-950/80 p-5 sm:p-6">
      <h2 className="text-lg font-semibold">What do you want to understand?</h2>
      <p className="mt-1 text-sm text-indigo-200">Any topic, in any language. You get a few questions first, so the tutor starts where your understanding ends. Then one step at a time: predict, read why, check. You can stop and come back.</p>
      {aiKey?.status === "ok" && (
        <form onSubmit={submit} className="mt-4 grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_200px_auto]">
          <label className="block min-w-0 text-sm font-medium">Your goal
            <input required dir="auto" minLength={MIN_GOAL} maxLength={300} value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="For example: why is quicksort usually faster than merge sort?" className="mt-1 w-full rounded-xl border border-indigo-400/20 bg-[#0c1428] px-3 py-2.5 text-sm text-white outline-none placeholder:text-indigo-300/60 focus:border-violet-400" />
          </label>
          <LanguageField value={language} onChange={setLanguage} />
          <button type="submit" disabled={busy || goal.trim().length < MIN_GOAL} className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3 text-sm font-semibold disabled:opacity-50">{busy ? "Planning the topic…" : "Start"}</button>
        </form>
      )}
      {aiKey !== undefined && aiKey?.status !== "ok" && <AiKeyNeeded aiKey={aiKey} why="The tutor runs on your own AI key. A free Groq or Google Gemini key works." />}
      {(error || keyError) && <p role="alert" className="mt-3 text-sm text-rose-200">{error || keyError}</p>}
    </section>
  );
}
