import type { ReactNode, Ref } from "react";
import type { TutorStep, TutorTurn } from "@ai-tutor/types";
import Markdown from "@/components/ui/Markdown";
import MarkdownWithDiagrams from "@/components/ui/MarkdownWithDiagrams";

const LABELS: Record<TutorTurn["phase"], string> = { probe: "Finding where to start", predict: "Predict", check: "Why, and a check", practice: "Practice", done: "Recap" };
const text = "break-words text-[15px] leading-7 text-indigo-100";

/** One thing the tutor wrote, its question and the learner's answer. children: what comes under the newest one. */
export default function TutorTurnCard({ turn, plan, ref, children }: { turn: TutorTurn; plan: TutorStep[]; ref?: Ref<HTMLElement>; children?: ReactNode }) {
  return (
    <article dir="auto" ref={ref} className="scroll-mt-4 space-y-4 rounded-2xl border border-blue-800/80 bg-gradient-to-br from-blue-950/90 to-indigo-950/80 p-5 sm:p-6">
      {turn.feedback && <div className="rounded-xl border border-violet-400/25 bg-violet-400/10 p-4"><Markdown text={turn.feedback} className={text} /></div>}
      <p className="text-xs text-blue-300">{LABELS[turn.phase]}{turn.step !== null && turn.phase !== "practice" ? ` · step ${turn.step + 1}: ${plan[turn.step].title}` : ""}</p>
      <MarkdownWithDiagrams text={turn.bodyMd} />
      {turn.question && <Markdown text={turn.question} className="break-words text-[15px] font-semibold leading-7 text-white" />}
      {turn.answer !== null && (
        <div className="rounded-xl border border-indigo-400/20 bg-black/15 p-4 text-sm leading-6">
          <p className="text-xs text-indigo-300">Your answer</p>
          <p className="whitespace-pre-wrap break-words">{turn.answer}</p>
          {turn.thinking && <p className="mt-2 whitespace-pre-wrap break-words text-indigo-200">{turn.thinking}</p>}
        </div>
      )}
      {children}
    </article>
  );
}
