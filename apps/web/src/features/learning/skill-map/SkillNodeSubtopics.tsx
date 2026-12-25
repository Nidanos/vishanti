import SkillSubtopicItem from "./SkillSubtopicItem";
import type { SkillMapSubtopic } from "./types";

type Props = {
  subtopics: SkillMapSubtopic[];
  onSelectSubtopic: (subtopic: string) => void;
};

/** Inline dropdown list displaying subtopics beneath an expanded roadmap topic. */
export default function SkillNodeSubtopics({ subtopics, onSelectSubtopic }: Props) {
  if (subtopics.length === 0) {
    return (
      <div className="mt-2.5 rounded-2xl border border-[#1e2a5e]/50 bg-[#090f2c]/80 p-4 text-xs text-[#94a3b8]">
        No subtopics available for this topic yet.
      </div>
    );
  }

  return (
    <div className="mt-2.5 space-y-2 rounded-2xl border border-[#1e2a5e]/70 bg-[#090f2c]/95 p-3 backdrop-blur-xl shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
      {subtopics.map(({ name, status }, index) => (
        <SkillSubtopicItem
          key={name}
          subtopic={name}
          index={index}
          isCompleted={status === "completed"}
          isCurrent={status === "current"}
          isLocked={status === "locked"}
          onSelect={onSelectSubtopic}
        />
      ))}
    </div>
  );
}
