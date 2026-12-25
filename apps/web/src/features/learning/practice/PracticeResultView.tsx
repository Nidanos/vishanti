import { useRouter } from "next/navigation";
import { ArrowRight, BarChart2, Check, MessageSquareText, RefreshCw } from "lucide-react";
import type { SubmissionResult } from "@ai-tutor/types";
import { VERDICT_TEXT } from "@/lib/verdicts";
import HintBulbIcon from "./HintBulbIcon";
import ResultHeroArt from "./ResultHeroArt";
import ResultTestsPanel from "./ResultTestsPanel";

// counted: false for a replay, or once hint 5 has shown the answer
type Props = { result: SubmissionResult; counted: boolean; onContinue: () => void; onResubmit: () => void; onTryAgain: () => void; onHint: () => void; onTutor?: () => void };

const PRIMARY_BTN = "inline-flex min-w-[200px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563eb] via-[#6366f1] to-[#9333ea] px-6 py-3 text-sm font-semibold text-white shadow-[0_4px_20px_rgba(99,102,241,0.45)] hover:opacity-95 transition-all";
const SECONDARY_BTN = "inline-flex min-w-[200px] items-center justify-center gap-2 rounded-xl border border-[#3b4b94]/70 bg-[#161f52]/80 px-6 py-3 text-sm font-semibold text-[#e2e8f0] hover:border-[#818cf8] hover:text-white transition-all";

/** Passed ("Exercise complete") and Failed ("Not quite yet") post-submit views. */
export default function PracticeResultView({ result, counted, onContinue, onResubmit, onTryAgain, onHint, onTutor }: Props) {
  const router = useRouter();
  const passed = result.verdict === "AC";
  if (result.verdict === "SE") return <CheckerProblem onResubmit={onResubmit} onEdit={onTryAgain} />;
  const summary = `${VERDICT_TEXT[result.verdict]}.${result.verdict !== "CE" && result.testsTotal > 1 ? ` ${result.testsPassed} of ${result.testsTotal} tests passed.` : ""}`;

  return (
    <section className="mx-auto w-full max-w-[760px] rounded-3xl border border-[#3b4b94]/50 bg-[#141a46]/55 px-6 py-8 sm:px-12 sm:py-10 text-center shadow-[0_24px_80px_rgba(4,8,28,0.65)] backdrop-blur-2xl">
      <ResultHeroArt passed={passed} />
      <h2 className="mt-4 flex items-center justify-center gap-2 text-3xl sm:text-[38px] font-bold tracking-tight">
        {passed ? (
          <><span className="text-white">Exercise</span><span className="bg-gradient-to-r from-[#818cf8] via-[#a855f7] to-[#60a5fa] bg-clip-text text-transparent">complete</span><Check size={30} strokeWidth={3} className="text-[#38bdf8]" /></>
        ) : (
          <><span className="text-white">Not quite</span><span className="bg-gradient-to-r from-[#818cf8] to-[#9333ea] bg-clip-text text-transparent">yet</span></>
        )}
      </h2>

      <p className="mt-2.5 text-sm sm:text-base font-semibold text-white">{summary}</p>
      <p className="mt-1 text-xs sm:text-sm text-[#94a3b8]">{!passed ? "Take another look at your solution." : counted ? "Your progress has been updated." : "This one doesn't change your progress, because you'd already seen the answer."}</p>

      <ResultTestsPanel result={result} />

      <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
        {passed ? (
          <>
            <button type="button" onClick={onContinue} className={PRIMARY_BTN}><span>Continue</span><ArrowRight size={16} /></button>
            <button type="button" onClick={() => router.push("/progress")} className={SECONDARY_BTN}><BarChart2 size={16} className="text-[#818cf8]" /><span>View Progress</span></button>
          </>
        ) : (
          <>
            <button type="button" onClick={onTryAgain} className={PRIMARY_BTN}><RefreshCw size={15} /><span>Try Again</span><ArrowRight size={15} /></button>
            <button type="button" onClick={onHint} className={SECONDARY_BTN}><HintBulbIcon size="xs" /><span>Need a Hint</span></button>
            {onTutor && <button type="button" onClick={onTutor} className={SECONDARY_BTN}><MessageSquareText size={15} className="text-[#818cf8]" /><span>Go over the idea</span></button>}
          </>
        )}
      </div>

      <div className="mt-7 flex items-center justify-center gap-4 text-xs text-[#94a3b8]">
        <span className="h-px w-16 bg-white/10" aria-hidden="true" />
        <span>{passed ? "Consistency today creates opportunity tomorrow." : "Every attempt helps you learn."}</span>
        <span className="h-px w-16 bg-white/10" aria-hidden="true" />
      </div>
    </section>
  );
}

/** The checker failed, not the learner: nothing was counted, and the answer is still in the editor. */
function CheckerProblem({ onResubmit, onEdit }: { onResubmit: () => void; onEdit: () => void }) {
  return (
    <section role="alert" className="mx-auto w-full max-w-[760px] rounded-3xl border border-amber-300/30 bg-[#141a46]/55 px-6 py-10 text-center sm:px-12">
      <h2 className="text-2xl font-bold text-white">We couldn&apos;t check your answer</h2>
      <p className="mt-3 text-sm text-[#cbd5e1]">The checker had a problem on our side. Your answer is kept, and this doesn&apos;t count as a try.</p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
        <button type="button" onClick={onResubmit} className={PRIMARY_BTN}><RefreshCw size={15} /><span>Check again</span></button>
        <button type="button" onClick={onEdit} className={SECONDARY_BTN}>Back to my answer</button>
      </div>
    </section>
  );
}
