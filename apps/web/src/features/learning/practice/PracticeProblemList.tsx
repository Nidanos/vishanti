import { AlertCircle, RefreshCw } from "lucide-react";
import type { CourseSlug, SkillExerciseItem } from "@ai-tutor/types";
import SkillMapLegend from "../skill-map/SkillMapLegend";
import SkillNodeConnector from "../skill-map/SkillNodeConnector";
import ProblemPathItem from "./ProblemPathItem";
import { useSkillExercises } from "./useSkillExercises";

type Props = { courseSlug: CourseSlug; skillKey: string; subtopicName: string; onSelectProblem: (item: SkillExerciseItem) => void };

/** Ordered practice problems card matching the Skill Map layout and lock progression. */
export default function PracticeProblemList({ courseSlug, skillKey, subtopicName, onSelectProblem }: Props) {
  const { exercises, loading, error, reload } = useSkillExercises({ courseSlug, skillKey });
  const solvedCount = exercises.filter((e) => e.status === "completed").length;

  return (
    <section className="rounded-3xl border border-[#1e2958]/60 bg-[#0d1435]/70 p-6 sm:p-7 backdrop-blur-xl shadow-2xl">
      <div className="flex flex-col gap-4 border-b border-[#1e2958]/50 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white">Practice Problems</h2>
          <p className="mt-1 text-xs text-[#94a3b8]">{subtopicName}{exercises.length > 0 ? ` · ${solvedCount} of ${exercises.length} solved` : ""}</p>
        </div>
        <SkillMapLegend />
      </div>

      <div className="mt-6 pr-0 md:pr-28">
        {loading && <div className="space-y-4">{[1, 2, 3].map((n) => <div key={n} className="h-20 animate-pulse rounded-2xl border border-[#1e2958]/50 bg-[#131b42]/50" />)}</div>}
        {!loading && error && (
          <div role="alert" className="flex items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
            <span className="flex items-center gap-2"><AlertCircle size={17} /> {error}</span>
            <button type="button" onClick={() => void reload()} className="inline-flex items-center gap-1.5 underline"><RefreshCw size={14} /> Retry</button>
          </div>
        )}
        {!loading && !error && exercises.length === 0 && (
          <p className="rounded-2xl border border-[#1e2958]/60 bg-[#0c1334]/60 p-5 text-sm text-[#94a3b8]">Practice problems for this topic are being prepared. Check back shortly.</p>
        )}
        {!loading && !error && exercises.map((item, idx) => (
          <div key={item.id} className="flex flex-col">
            <ProblemPathItem item={item} index={idx} onSelect={onSelectProblem} />
            {idx < exercises.length - 1 && <SkillNodeConnector fromStatus={item.status} toStatus={exercises[idx + 1].status} />}
          </div>
        ))}
      </div>
    </section>
  );
}
