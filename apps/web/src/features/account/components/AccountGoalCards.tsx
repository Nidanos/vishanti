import { BarChart2, Target } from "lucide-react";
import type { CourseDefinition } from "@/lib/courses";
import CoursePicker from "./CoursePicker";

export type LevelInfo = { label: string; description: string };

type Props = { course: CourseDefinition; level: LevelInfo };

/** Right-side Learning Goal and Current Level cards matching Image 2. */
export default function AccountGoalCards({ course, level }: Props) {
  return (
    <div className="flex h-full flex-col gap-6">
      <section className="flex-1 rounded-3xl border border-[#1e2958]/60 bg-[#0d1435]/70 p-6 backdrop-blur-xl shadow-2xl">
        <div className="flex items-center gap-3.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-full border border-[#6366f1]/40 bg-[#1a2054] text-[#93c5fd]">
            <Target size={18} />
          </span>
          <div>
            <h2 className="text-base font-bold text-white">Your course</h2>
            <p className="text-xs text-[#94a3b8]">Switch any time. Your progress in each one is kept.</p>
          </div>
        </div>

        <CoursePicker current={course.slug} />
      </section>

      <section className="flex-1 rounded-3xl border border-[#1e2958]/60 bg-[#0d1435]/70 p-6 backdrop-blur-xl shadow-2xl">
        <div className="flex items-center gap-3.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#6366f1]/40 bg-[#1a2054] text-[#93c5fd]">
            <BarChart2 size={18} />
          </span>
          <div>
            <h2 className="text-base font-bold text-white">Current Level</h2>
            <p className="text-xs text-[#94a3b8]">Your current skill level.</p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-4 rounded-2xl border border-[#2a3875]/60 bg-[#0d1338]/75 p-4">
          <span className="flex size-12 shrink-0 items-end justify-center gap-1 rounded-xl border border-[#3b4b94]/50 bg-[#182154] p-2.5" aria-hidden="true">
            <span className="h-2.5 w-1.5 rounded-sm bg-[#6366f1]" />
            <span className="h-4 w-1.5 rounded-sm bg-[#8b5cf6]" />
            <span className="h-6 w-1.5 rounded-sm bg-[#38bdf8]" />
          </span>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-semibold text-white">{level.label}</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-[#94a3b8]">{level.description}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
