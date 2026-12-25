import { ChevronRight } from "lucide-react";
import type { SkillExerciseItem } from "@ai-tutor/types";
import SkillNodeStatusIcon from "../skill-map/SkillNodeStatusIcon";
import YouAreHereBadge from "../skill-map/YouAreHereBadge";

type Props = {
  item: SkillExerciseItem;
  index: number;
  onSelect: (item: SkillExerciseItem) => void;
};

/** Interactive exercise card matching the Skill Map node styling and lock rules. */
export default function ProblemPathItem({ item, index, onSelect }: Props) {
  const isCurrent = item.status === "current";
  const isCompleted = item.status === "completed";
  const isLocked = item.status === "locked";

  const boxClass = isCurrent
    ? "border-2 border-[#a855f7] bg-gradient-to-r from-[#20104a]/70 via-[#151c4a]/60 to-[#1e1044]/60 shadow-[0_0_28px_rgba(168,85,247,0.38)] hover:border-[#c084fc]"
    : isCompleted
      ? "border border-[#1e2d6b]/60 bg-[#141b45]/75 hover:border-[#2563eb]/70 hover:bg-[#192256]/85"
      : "border border-[#19234e]/50 bg-[#0c1232]/50 opacity-60 cursor-not-allowed";

  const subtext = isLocked
    ? "Solve previous problem to unlock"
    : isCompleted
      ? `Solved · Level ${item.rung} of 5 · Click to practice again`
      : `Active challenge · Level ${item.rung} of 5`;

  return (
    <div className="relative w-full">
      <button
        type="button"
        disabled={isLocked}
        onClick={isLocked ? undefined : () => onSelect(item)}
        className={`group flex w-full items-center gap-4 rounded-2xl p-4 text-left transition-all ${boxClass}`}
      >
        <SkillNodeStatusIcon status={item.status} />

        <div className="min-w-0 flex-1">
          <span className={`block font-semibold ${isLocked ? "text-[#94a3b8]" : "text-white"} ${isCurrent ? "font-bold" : ""}`}>
            {index + 1}. {item.title}
          </span>
          <p className={`mt-0.5 truncate text-xs sm:text-sm ${isCurrent ? "text-[#c4b5fd]" : isCompleted ? "text-[#94a3b8]" : "text-[#64748b]"}`}>
            {subtext}
          </p>
        </div>

        {!isLocked && (
          <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#93c5fd]">
            {isCompleted && <span className="hidden sm:inline">Practice again</span>}
            <ChevronRight className={`size-5 transition-transform group-hover:translate-x-1 ${isCurrent ? "text-[#c084fc]" : "text-[#60a5fa]"}`} />
          </span>
        )}
      </button>

      {isCurrent && <YouAreHereBadge />}
    </div>
  );
}
