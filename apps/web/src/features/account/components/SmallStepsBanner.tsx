import { GraduationCap } from "lucide-react";
import SparkleStar from "@/features/learning/practice/SparkleStar";

const WAVE = "M 2 6 Q 8 1, 14 6 T 26 6 T 38 6 T 50 6 T 62 6";

/** Full-width motivational banner matching Image 2 account layout. */
export default function SmallStepsBanner() {
  return (
    <section className="relative flex items-center justify-between gap-6 overflow-hidden rounded-3xl border border-[#3b4b94]/55 bg-gradient-to-r from-[#121944]/85 via-[#181e52]/80 to-[#251754]/85 px-6 py-5 sm:px-8 shadow-2xl backdrop-blur-xl">
      <div className="flex items-center gap-5">
        <span className="grid size-12 shrink-0 place-items-center rounded-full border border-[#6366f1]/50 bg-[#1a2258]/90 text-white shadow-[0_0_22px_rgba(99,102,241,0.4)]">
          <GraduationCap size={22} />
        </span>
        <div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight">
            <span className="text-white">Small steps. </span>
            <span className="bg-gradient-to-r from-[#818cf8] via-[#a855f7] to-[#c084fc] bg-clip-text text-transparent">Big progress.</span>
          </h2>
          <p className="mt-0.5 text-xs sm:text-sm text-[#cbd5e1]">Keep learning, keep building, and stay consistent.</p>
        </div>
      </div>

      <div className="hidden items-center gap-6 md:flex" aria-hidden="true">
        <div className="relative flex items-center gap-3">
          <span className="size-1 rounded-full bg-[#60a5fa]/70" />
          <SparkleStar className="size-6 text-[#60a5fa]/75 drop-shadow-[0_0_12px_rgba(96,165,250,0.65)]" />
        </div>
        <div className="flex flex-col items-start -rotate-6 text-xs italic leading-tight text-[#818cf8]/90">
          <span>Better Skills</span>
          <span className="pl-2">Brighter You</span>
          <svg className="mt-1.5 h-2.5 w-16 text-[#8b5cf6]/80" viewBox="0 0 64 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d={WAVE} /></svg>
        </div>
      </div>
    </section>
  );
}
