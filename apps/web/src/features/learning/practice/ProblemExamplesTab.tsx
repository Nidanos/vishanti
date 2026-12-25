import type { Exercise } from "@ai-tutor/types";
import ProblemTipCard from "./ProblemTipCard";

type Props = { exercise: Exercise | null };

/** Structured sample test cases tab matching the Problem tab visual style. */
export default function ProblemExamplesTab({ exercise }: Props) {
  const tests = exercise?.sampleTests ?? [];

  return (
    <div className="mt-5 flex flex-1 flex-col justify-between">
      <div>
        <h3 className="text-lg font-bold tracking-tight text-white">Sample Examples</h3>
        <p className="mt-1 text-sm text-[#94a3b8]">Trace sample inputs and exact expected output formatting.</p>

        <div className="mt-5 space-y-4">
          {tests.length ? (
            tests.map((t, i) => (
              <div key={t.seq} className="rounded-2xl border border-[#1e2a5e]/70 bg-[#080e28]/90 p-4 space-y-3">
                <p className="text-sm font-semibold text-white">{t.name || `Example ${i + 1}`}</p>
                {t.input !== null && t.input !== "" && (
                  <div>
                    <span className="text-xs font-medium text-[#94a3b8]">Input</span>
                    <pre className="mt-1 whitespace-pre-wrap rounded-xl border border-[#1e2958]/60 bg-[#0c1334]/80 px-3.5 py-2.5 font-mono text-xs sm:text-[13px] text-[#93c5fd]">{t.input}</pre>
                  </div>
                )}
                {t.expectedOutput !== null && (
                  <div>
                    <span className="text-xs font-medium text-[#94a3b8]">Expected Output</span>
                    <pre className="mt-1 whitespace-pre-wrap rounded-xl border border-[#1e2958]/60 bg-[#0c1334]/80 px-3.5 py-2.5 font-mono text-xs sm:text-[13px] text-[#cbd5e1]">{t.expectedOutput}</pre>
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="rounded-2xl border border-[#1e2a5e]/60 bg-[#080e28]/80 p-4 text-sm text-[#94a3b8]">Run standard inputs to verify sample behavior.</p>
          )}
        </div>
      </div>

      <ProblemTipCard tipText="Output formatting, spacing, and line breaks must match the expected output exactly." />
    </div>
  );
}
