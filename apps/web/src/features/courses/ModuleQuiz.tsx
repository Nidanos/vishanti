import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import type { GuidedProgress, GuidedQuizQuestion } from "@ai-tutor/types";
import { errorMessage } from "@/lib/api/client";
import { finishModule } from "./api";

type Props = { courseId: string; module: number; quiz: GuidedQuizQuestion[]; onFinished: (progress: GuidedProgress) => void };

/** Checking the answers finishes the module, whatever the score: the point is the explanation. */
export default function ModuleQuiz({ courseId, module, quiz, onFinished }: Props) {
  const [answers, setAnswers] = useState<(number | undefined)[]>(() => quiz.map(() => undefined));
  const [checked, setChecked] = useState<GuidedProgress | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const complete = answers.every((a) => a !== undefined);

  async function check() {
    setBusy(true);
    setError("");
    try {
      const { progress } = await finishModule(courseId, module, answers as number[]);
      setChecked(progress);
      onFinished(progress);
    } catch (cause) {
      setError(errorMessage(cause, "Couldn't save your answers. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  function retry() {
    setAnswers(quiz.map(() => undefined));
    setChecked(null);
  }

  return (
    <section aria-label="Quiz" className="space-y-5 border-t border-indigo-400/15 pt-5">
      <h2 className="text-lg font-semibold">Check yourself</h2>
      {quiz.map((q, i) => (
        <fieldset key={i} disabled={checked !== null || busy}>
          <legend className="text-sm font-medium leading-6">{i + 1}. {q.question}</legend>
          <div className="mt-2 space-y-2">
            {q.options.map((option, o) => {
              const right = checked && o === q.answer;
              const wrong = checked && o === answers[i] && o !== q.answer;
              return (
                <label key={o} className={`flex items-start gap-3 rounded-xl border p-3 text-sm leading-6 ${right ? "border-emerald-400/50 bg-emerald-500/10" : wrong ? "border-rose-400/50 bg-rose-500/10" : answers[i] === o ? "border-violet-400/60 bg-violet-500/10" : "border-indigo-400/20 bg-black/10"} ${checked ? "" : "cursor-pointer hover:border-violet-400/50"}`}>
                  <input type="radio" name={`question-${i}`} checked={answers[i] === o} onChange={() => setAnswers(answers.map((a, k) => (k === i ? o : a)))} className="mt-1.5 accent-violet-500" />
                  <span className="min-w-0 flex-1 break-words">{option}</span>
                  {right && <CheckCircle2 size={18} aria-label="Right answer" className="mt-0.5 shrink-0 text-emerald-300" />}
                  {wrong && <XCircle size={18} aria-label="Your answer, not right" className="mt-0.5 shrink-0 text-rose-300" />}
                </label>
              );
            })}
          </div>
          {checked && <p className="mt-2 text-sm leading-6 text-indigo-200">{q.explanation}</p>}
        </fieldset>
      ))}
      {checked ? (
        <p role="status" className="text-sm font-semibold">You got {checked.correct} of {checked.total}. <button type="button" onClick={retry} className="font-normal text-violet-300 underline">Try again</button></p>
      ) : (
        <button type="button" onClick={() => void check()} disabled={!complete || busy} className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3 text-sm font-semibold disabled:opacity-50">{busy ? "Checking…" : "Check my answers"}</button>
      )}
      {error && <p role="alert" className="text-sm text-rose-200">{error}</p>}
    </section>
  );
}
