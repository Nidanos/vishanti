import { ArrowLeft, BarChart2 } from "lucide-react";
import type { CourseSlug } from "@ai-tutor/types";
import PracticeLoadingArt from "./PracticeLoadingArt";
import PracticeLoadingDoodles from "./PracticeLoadingDoodles";
import PracticeLoadingHeader from "./PracticeLoadingHeader";
import SparkleStar from "./SparkleStar";

type Props = {
  courseSlug: CourseSlug; courseTitle: string; topicName: string;
  subtopicName: string; progress: number; onExit: () => void;
};

/** Full-screen frosted-glass loading overlay matching the Image 2 mock. */
export default function PracticeLoadingScreen({ courseSlug, courseTitle, topicName, subtopicName, progress, onExit }: Props) {
  const badgeText = courseSlug === "dsa" ? "DSA" : "C++";

  return (
    <div className="app-background fixed inset-0 z-50 flex flex-col overflow-y-auto text-white">
      <PracticeLoadingHeader />
      <PracticeLoadingDoodles />

      <div className="relative z-10 mx-auto w-full max-w-[1600px] px-5 pt-2 sm:px-8">
        <button type="button" onClick={onExit} className="inline-flex items-center gap-2 text-sm font-medium text-[#93c5fd] hover:text-white transition-colors">
          <ArrowLeft size={16} /><span>Back to Home</span>
        </button>
      </div>

      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-8">
        <section aria-busy="true" aria-label="Preparing your practice exercise" className="w-full max-w-[660px] rounded-3xl border border-[#43539e]/45 bg-[#161c4a]/45 px-7 py-9 sm:px-14 sm:py-11 text-center shadow-[0_24px_80px_rgba(4,8,28,0.65)] backdrop-blur-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#4355a8]/55 bg-[#1e265a]/75 px-4 py-1.5 text-xs sm:text-[13px] font-medium text-[#e2e8f0]">
            <SparkleStar className="size-3.5 text-[#818cf8]" /> Preparing your practice
          </span>

          <PracticeLoadingArt badgeText={badgeText} />

          <h1 className="mt-6 text-2xl sm:text-[32px] font-bold tracking-tight">
            <span className="text-white">Preparing your </span>
            <span className="bg-gradient-to-r from-[#38bdf8] via-[#60a5fa] to-[#818cf8] bg-clip-text text-transparent">exercise...</span>
          </h1>
          <p className="mt-2 text-sm sm:text-[15px] text-[#cbd5e1]">Finding the right challenge for you.</p>

          <div className="mx-auto mt-6 h-2.5 w-full max-w-[420px] overflow-hidden rounded-full bg-[#1e2658]/90">
            <div className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] via-[#6366f1] to-[#a855f7] shadow-[0_0_16px_rgba(99,102,241,0.85)] transition-all duration-150 ease-out" style={{ width: `${progress}%` }} />
          </div>

          <p className="mt-3.5 inline-flex items-center justify-center gap-2 text-xs text-[#94a3b8]">
            <SparkleStar className="size-3 text-[#818cf8]" /> This will only take a moment.
          </p>

          <div className="mx-auto mt-8 flex max-w-[520px] flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#3b4b94]/50 bg-[#182052]/55 px-6 py-4 text-left">
            <div className="flex min-w-0 items-center gap-4">
              <div className="grid size-12 shrink-0 place-items-center rounded-xl border border-[#4355a8]/40 bg-[#222c6b]/90 text-sm font-bold text-white">{badgeText}</div>
              <div className="min-w-0">
                <p className="text-xs text-[#94a3b8]">Practice Topic</p>
                <p className="truncate text-sm sm:text-base font-semibold text-white">{courseTitle} {topicName}</p>
                <p className="truncate text-xs text-[#94a3b8]">{subtopicName}</p>
              </div>
            </div>
            <div className="hidden h-11 w-px shrink-0 bg-[#3b4b94]/50 sm:block" aria-hidden="true" />
            <div className="flex shrink-0 items-center gap-3 text-xs sm:text-[13px] font-medium leading-snug text-[#cbd5e1]">
              <BarChart2 size={20} className="shrink-0 text-[#60a5fa]" />
              <span>Matched to your<br />current skill level</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
