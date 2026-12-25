import { Clock, Code2, Cpu } from "lucide-react";
import type { Exercise } from "@ai-tutor/types";

type Props = { exercise: Exercise | null };

const limitsOf = ({ timeLimitMs, memoryLimitMb }: Exercise) => [
  { icon: Clock, label: "Execution Time Limit", value: `${timeLimitMs} ms`, accent: "text-[#38bdf8] bg-[#38bdf8]/10 border-[#38bdf8]/25" },
  { icon: Cpu, label: "Memory Overhead Limit", value: `${memoryLimitMb} MB`, accent: "text-[#c084fc] bg-[#a855f7]/10 border-[#a855f7]/25" },
];

/** Constraints, runtime bounds, and submission rules matching the Problem tab layout. */
export default function ProblemConstraintsTab({ exercise }: Props) {
  if (!exercise) return null;
  if (exercise.rung === 1) return <p className="mt-5 text-sm leading-relaxed text-[#cbd5e1]">Nothing runs at this level: type exactly what the program prints, line by line.</p>;

  return (
    <div className="mt-5 flex flex-1 flex-col justify-between">
      <div>
        <h3 className="text-lg font-bold tracking-tight text-white">Constraints & Limits</h3>
        <p className="mt-1 text-sm text-[#94a3b8]">Runtime boundaries and submission guidelines for evaluation.</p>

        <div className="mt-5 space-y-3">
          {limitsOf(exercise).map(({ icon: Icon, label, value, accent }) => (
            <div key={label} className="flex items-center justify-between rounded-xl border border-[#1e2a5e]/70 bg-[#080e28]/90 px-4 py-3.5">
              <div className="flex items-center gap-3 text-sm font-medium text-[#e2e8f0]">
                <Icon size={16} className="text-[#94a3b8]" />
                <span>{label}</span>
              </div>
              <span className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold ${accent}`}>{value}</span>
            </div>
          ))}

          <div className="flex items-center justify-between rounded-xl border border-[#1e2a5e]/70 bg-[#080e28]/90 px-4 py-3.5">
            <div className="flex items-center gap-3 text-sm font-medium text-[#e2e8f0]">
              <Code2 size={16} className="text-[#94a3b8]" />
              <span>Standard</span>
            </div>
            <span className="rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-300">
              C++20
            </span>
          </div>
        </div>

        <h4 className="mt-6 text-sm font-semibold text-white">Submission Guidelines</h4>
        <ul className="mt-2.5 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[#cbd5e1]">
          <li>Keep your solution self-contained inside the provided entry point.</li>
          <li>Avoid external file I/O or network calls during sandboxed grading.</li>
          <li>Ensure output spacing and trailing newlines match expected test results.</li>
        </ul>
      </div>

    </div>
  );
}
