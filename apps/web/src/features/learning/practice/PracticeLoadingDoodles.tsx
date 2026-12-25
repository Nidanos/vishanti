const WAVE = "M 2 6 Q 8 1, 14 6 T 26 6 T 38 6 T 50 6 T 62 6";

/** Decorative ambient notes and particles surrounding the Image 2 loading overlay. */
export default function PracticeLoadingDoodles() {
  return (
    <div className="pointer-events-none fixed inset-0 hidden overflow-hidden select-none lg:block" aria-hidden="true">
      <div className="absolute right-12 top-24 flex flex-col items-start -rotate-6 text-sm italic leading-snug text-[#818cf8]/80">
        <span>Practice</span><span className="pl-3">today</span><span className="pl-1">Build tomorrow</span>
        <svg className="mt-1.5 h-3 w-20 text-[#6366f1]/70" viewBox="0 0 64 12" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d={WAVE} /></svg>
      </div>

      <span className="absolute right-24 top-[48%] -rotate-12 font-mono text-3xl font-bold text-[#6366f1]/25">&lt;/&gt;</span>

      <div className="absolute bottom-14 right-14 flex flex-col items-start -rotate-6 text-sm italic leading-snug text-[#a78bfa]/80">
        <span>You&apos;ve</span><span className="pl-2">got this</span><span className="pl-4">&lt;3</span>
        <svg className="mt-1.5 h-3 w-16 text-[#8b5cf6]/70" viewBox="0 0 64 12" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d={WAVE} /></svg>
      </div>

      <div className="absolute bottom-12 left-10 flex flex-col items-start -rotate-6 text-sm italic leading-snug text-[#818cf8]/75">
        <span>Small steps.</span><span className="pl-2">Big progress.</span>
        <svg className="mt-1.5 h-3 w-20 text-[#6366f1]/70" viewBox="0 0 64 12" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d={WAVE} /></svg>
      </div>

      <span className="absolute left-36 bottom-1/3 size-1.5 rounded-full bg-[#60a5fa]/70 shadow-[0_0_10px_#60a5fa]" />
      <span className="absolute left-24 top-1/3 size-1 rounded-full bg-[#60a5fa]/50 shadow-[0_0_8px_#60a5fa]" />
      <span className="absolute right-12 top-1/3 size-1 rounded-full bg-[#c084fc]/70 shadow-[0_0_8px_#c084fc]" />
    </div>
  );
}
