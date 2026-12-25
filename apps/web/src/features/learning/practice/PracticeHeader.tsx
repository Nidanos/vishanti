import { ChevronRight, X } from "lucide-react";
import PracticeAnnotation from "./PracticeAnnotation";

type Props = {
  courseTitle: string; topicName: string; subtopicName: string;
  exerciseTitle?: string; promptSummary?: string;
  level?: number; totalLevels?: number; passed?: boolean; showSummary?: boolean;
  onExit: () => void;
};

/** Dedicated practice header with breadcrumbs, level meter, and exit button. */
export default function PracticeHeader({
  courseTitle, topicName, subtopicName, exerciseTitle, promptSummary,
  level, totalLevels = 5, passed = false, showSummary = true, onExit,
}: Props) {
  const percentage = Math.round(((level ?? 0) / totalLevels) * 100);

  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-[13px] text-[#94a3b8]">
          <span>Learn</span><ChevronRight size={13} className="text-[#475569]" />
          <span>{courseTitle}</span><ChevronRight size={13} className="text-[#475569]" />
          <span>{topicName}</span><ChevronRight size={13} className="text-[#475569]" />
          <span className="font-medium text-[#60a5fa]">Practice</span>
        </nav>

        <h1 className="mt-2.5 text-2xl sm:text-[32px] font-bold tracking-tight leading-tight">
          <span className="text-white">{courseTitle} </span>
          <span className="bg-gradient-to-r from-[#818cf8] via-[#a855f7] to-[#c084fc] bg-clip-text text-transparent">{topicName}</span>
        </h1>
        <h2 className="mt-2 text-base sm:text-lg font-semibold text-white tracking-tight">{exerciseTitle ?? subtopicName}</h2>
        {showSummary && <p className="mt-1 text-xs sm:text-sm text-[#94a3b8]">{promptSummary ?? "Write code to solve the challenge step by step."}</p>}
      </div>

      <div className="flex flex-col items-end gap-2 shrink-0">
        <div className="flex flex-wrap items-center gap-4 sm:gap-5">
          <div className="flex flex-col items-start gap-1.5">
            <span className="text-xs font-semibold text-[#e2e8f0]">Level {level ?? "–"} / {totalLevels}</span>
            <div className="h-2 w-28 sm:w-36 overflow-hidden rounded-full bg-[#151e45]">
              <div className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] via-[#6366f1] to-[#a855f7]" style={{ width: `${percentage}%` }} />
            </div>
          </div>
          <button
            type="button" onClick={onExit}
            className="inline-flex items-center gap-2 rounded-xl border border-[#253570]/90 bg-[#121a42]/80 px-4 py-2 text-xs font-medium text-[#e2e8f0] hover:border-[#8b5cf6] hover:text-white transition-colors"
          >
            <X size={14} /> Exit Practice
          </button>
        </div>
        <PracticeAnnotation lines={passed ? ["Great", "progress!", "Keep going!"] : undefined} />
      </div>
    </header>
  );
}
