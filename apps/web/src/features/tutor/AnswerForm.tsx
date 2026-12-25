import { useState, type FormEvent } from "react";
import type { TutorAnswer, TutorConfidence, TutorTurn } from "@ai-tutor/types";
import { errorMessage } from "@/lib/api/client";

const CONFIDENCE: { value: TutorConfidence; label: string }[] = [
  { value: "guess", label: "I'm guessing" },
  { value: "unsure", label: "Not sure" },
  { value: "sure", label: "I'm sure" },
];
const field = "mt-1 w-full rounded-xl border border-indigo-400/20 bg-[#0c1428] p-3 text-sm leading-6 text-white outline-none placeholder:text-indigo-300/60 focus:border-violet-400";
const choice = (on: boolean) => `cursor-pointer rounded-xl border px-3 py-2.5 text-sm leading-6 ${on ? "border-violet-400/60 bg-violet-500/10" : "border-indigo-400/20 bg-black/10 hover:border-violet-400/50"}`;

/** What they wrote stays in the form when the AI fails, so it can be sent again. */
export default function AnswerForm({ turn, onAnswer }: { turn: TutorTurn; onAnswer: (answer: TutorAnswer) => Promise<void> }) {
  const [answer, setAnswer] = useState("");
  const [thinking, setThinking] = useState("");
  const [confidence, setConfidence] = useState<TutorConfidence>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(given: Omit<TutorAnswer, "turn">) {
    setBusy(true);
    setError("");
    try {
      await onAnswer({ turn: turn.seq, ...given });
    } catch (cause) {
      setError(errorMessage(cause, "Couldn't send your answer. Please try again."));
      setBusy(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (confidence) void send({ answer: answer.trim(), confidence, ...(thinking.trim() && { thinking: thinking.trim() }) });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <fieldset disabled={busy} className="space-y-4">
        {turn.options.length > 0 ? (
          <div role="radiogroup" aria-label="Your answer" className="space-y-2">
            {turn.options.map((option) => (
              <label key={option} className={`flex items-start gap-3 ${choice(answer === option)}`}>
                <input type="radio" name="answer" checked={answer === option} onChange={() => setAnswer(option)} className="mt-1.5 accent-violet-500" />
                <span className="min-w-0 break-words">{option}</span>
              </label>
            ))}
          </div>
        ) : (
          <label className="block text-sm font-medium">Your answer
            <textarea dir="auto" required maxLength={4000} value={answer} onChange={(e) => setAnswer(e.target.value)} className={`${field} min-h-24`} />
          </label>
        )}
        <label className="block text-sm font-medium">How did you get there? <span className="font-normal text-indigo-300">(optional, but it helps the tutor most)</span>
          <textarea dir="auto" maxLength={2000} value={thinking} onChange={(e) => setThinking(e.target.value)} placeholder="What you thought of first, what you weren't sure about…" className={`${field} min-h-16`} />
        </label>
        <div role="radiogroup" aria-label="How sure are you?" className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium">How sure are you?</span>
          {CONFIDENCE.map((c) => (
            <label key={c.value} className={choice(confidence === c.value)}>
              <input type="radio" name="confidence" checked={confidence === c.value} onChange={() => setConfidence(c.value)} className="mr-2 accent-violet-500" />{c.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={busy || !answer.trim() || !confidence} className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3 text-sm font-semibold disabled:opacity-50">{busy ? "Reading your answer…" : "Send"}</button>
        <button type="button" disabled={busy} onClick={() => void send({ answer: "I don't know", confidence: "guess" })} className="text-sm text-violet-300 underline disabled:opacity-50">I don&apos;t know</button>
      </div>
      {error && <p role="alert" className="break-words text-sm text-rose-200">{error}</p>}
    </form>
  );
}
