import { Check, Timer, X } from "lucide-react";
import type { SubmissionResult } from "@ai-tutor/types";

type Props = { result: SubmissionResult };

/** Shared Test Results panel used by both Passed and Failed result views. */
export default function ResultTestsPanel({ result }: Props) {
  const passed = result.verdict === "AC";
  const pct = result.testsTotal > 0 ? Math.round((result.testsPassed / result.testsTotal) * 100) : passed ? 100 : 0;

  return (
    <div className="mt-7 rounded-2xl border border-[#2d3b7d]/70 bg-[#10163d]/70 p-5 sm:p-6 text-left">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
        <span className="text-sm font-semibold text-white">Test Results</span>
        <div className="flex items-center gap-4">
          <div className="flex flex-col items-start gap-1">
            <span className="text-xs font-medium text-[#cbd5e1]">{result.testsPassed} / {result.testsTotal} Passed</span>
            <div className="h-1.5 w-28 sm:w-36 overflow-hidden rounded-full bg-[#1e2658]">
              <div
                className={`h-full rounded-full ${passed ? "bg-gradient-to-r from-[#10b981] to-[#34d399] shadow-[0_0_10px_rgba(52,211,153,0.7)]" : "bg-gradient-to-r from-[#6366f1] to-[#a855f7]"}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#e2e8f0]">
            <Timer size={15} className={passed ? "text-[#34d399]" : "text-rose-400"} /> {pct}%
          </span>
        </div>
      </div>

      {result.tests.length > 0 && (
        <div className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {result.tests.map((t) => {
            const ok = t.verdict === "AC";
            return (
              <div key={t.seq} className="flex items-start gap-3">
                <span className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border ${ok ? "border-[#34d399]/60 bg-[#10b981]/20 text-[#34d399]" : "border-rose-500/50 bg-rose-500/15 text-rose-400"}`}>
                  {ok ? <Check size={14} strokeWidth={2.5} /> : <X size={14} strokeWidth={2.5} />}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">Test {t.seq}</p>
                  <p className="text-xs text-[#94a3b8]">{t.name}{!ok ? ` · ${t.verdict}` : ""}</p>
                  {!ok && t.visibility === "sample" && (t.expectedOutput !== undefined || t.output !== undefined) && (
                    <details className="mt-1.5 text-[11px] text-[#cbd5e1]">
                      <summary className="cursor-pointer text-[#818cf8] hover:underline">View output diff</summary>
                      <div className="mt-1.5 space-y-1 rounded-lg bg-[#080e28] p-2 font-mono">
                        {t.expectedOutput !== undefined && <pre className="whitespace-pre-wrap text-emerald-300">Expected: {t.expectedOutput}</pre>}
                        {t.output !== undefined && <pre className="whitespace-pre-wrap text-rose-300">Actual: {t.output}</pre>}
                      </div>
                    </details>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {result.compileOutput && (
        <pre className="mt-4 max-h-40 overflow-auto whitespace-pre-wrap rounded-xl border border-rose-500/30 bg-[#080e28] p-3 font-mono text-xs text-rose-200">
          {result.compileOutput}
        </pre>
      )}
    </div>
  );
}
