import { ChevronDown, Code } from "lucide-react";
import type { CourseSlug } from "@ai-tutor/types";

type Props = {
  courseSlug: CourseSlug;
  isPrediction?: boolean;
};

/** Header bar for code editor with dynamic language indicator matching Image 2. */
export default function EditorHeader({ courseSlug, isPrediction }: Props) {
  const isCpp = courseSlug === "cpp-basics";
  const badgeText = isCpp ? "C++" : "DSA";
  const labelText = isPrediction ? "Predicted Output" : isCpp ? "C++20" : "Algorithms";
  const badgeBg = isCpp ? "bg-[#2563eb] text-white" : "bg-purple-600 text-white";

  return (
    <div className="flex items-center justify-between border-b border-[#1e2958]/60 pb-3">
      <div className="flex items-center gap-2.5">
        <div className="grid size-7 place-items-center rounded-lg border border-[#3b82f6]/25 bg-[#1b1f4e] text-[#818cf8]">
          <Code size={15} />
        </div>
        <h3 className="text-sm sm:text-[15px] font-semibold text-white">Code Editor</h3>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-[#253570]/90 bg-[#121942]/90 px-3 py-1.5 text-xs font-medium text-white shadow-sm">
        <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${badgeBg}`}>
          {badgeText}
        </span>
        <span>{labelText}</span>
        <ChevronDown size={13} className="text-[#94a3b8]" />
      </div>
    </div>
  );
}
