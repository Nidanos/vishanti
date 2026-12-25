import Markdown from "@/components/ui/Markdown";
import type { Exercise } from "@ai-tutor/types";
import type { ProblemTab } from "./ProblemTabHeader";
import ProblemExamplesTab from "./ProblemExamplesTab";
import ProblemConstraintsTab from "./ProblemConstraintsTab";
import ProblemSampleOutput from "./ProblemSampleOutput";
import ProblemTipCard from "./ProblemTipCard";

type Props = {
  activeTab: ProblemTab;
  exercise: Exercise | null;
};

/** Detail view switching between Problem description, Examples, and Constraints. */
export default function ProblemView({ activeTab, exercise }: Props) {
  if (activeTab === "examples") return <ProblemExamplesTab exercise={exercise} />;
  if (activeTab === "constraints") return <ProblemConstraintsTab exercise={exercise} />;

  const firstTest = exercise?.sampleTests[0];

  return (
    <div className="mt-5 flex flex-1 flex-col justify-between">
      <div>
        <h3 className="text-lg font-bold tracking-tight text-white">{exercise?.title ?? "Practice Challenge"}</h3>
        <div className="mt-2.5 text-sm leading-relaxed text-[#cbd5e1]">
          {exercise ? <Markdown text={exercise.promptMd} className="text-sm leading-relaxed text-[#cbd5e1]" /> : <p>Loading exercise challenge details…</p>}
        </div>
        {/* Level 1 asks what a program prints: show the program, never a sample (its only test is the answer). */}
        {exercise?.rung === 1 ? (
          <div className="mt-6">
            <h4 className="mb-2.5 text-sm font-semibold text-white">Program to read</h4>
            <pre aria-label="Program to read" className="overflow-x-auto rounded-xl border border-[#1e2a5e]/70 bg-[#080e28]/90 px-4 py-3.5 font-mono text-xs leading-6 text-emerald-100 sm:text-[13px]"><code>{exercise.starterCode}</code></pre>
          </div>
        ) : (
          <ProblemSampleOutput sampleInput={firstTest?.input} expectedOutput={firstTest?.expectedOutput} />
        )}
      </div>
      <ProblemTipCard tipText={exercise?.skill.description} />
    </div>
  );
}
