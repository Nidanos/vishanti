import { Check } from "lucide-react";

type Props = { passed: boolean };

/** Top hero badge with confetti (passed) or gradient sad face (failed). */
export default function ResultHeroArt({ passed }: Props) {
  if (passed) {
    return (
      <div className="relative mx-auto flex h-24 w-64 items-center justify-center select-none" aria-hidden="true">
        <div className="absolute size-24 rounded-full bg-emerald-400/20 blur-2xl" />
        <span className="absolute left-4 bottom-4 size-1.5 rounded-full bg-emerald-400" />
        <span className="absolute right-5 bottom-5 size-1.5 rounded-full bg-purple-400" />
        <span className="absolute left-6 top-2 h-3 w-1.5 -rotate-45 rounded-full bg-[#3b82f6]/80" />
        <span className="absolute right-6 top-6 h-3 w-1.5 rotate-45 rounded-full bg-[#34d399]/80" />
        <span className="absolute left-16 bottom-1 h-2.5 w-1 rotate-12 rounded-full bg-[#a855f7]/80" />
        <div className="relative grid size-20 place-items-center rounded-full border-[3px] border-[#34d399] bg-emerald-950/40 shadow-[0_0_28px_rgba(52,211,153,0.45)]">
          <Check size={36} strokeWidth={2.8} className="text-[#34d399]" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto flex h-24 w-64 items-center justify-center select-none" aria-hidden="true">
      <div className="absolute size-24 rounded-full bg-rose-500/20 blur-2xl" />
      <div className="absolute left-6 top-5 h-12 w-16 -rotate-6 rounded-xl border border-white/10 bg-white/[0.03] px-2 pt-2 text-left font-mono text-[9px] text-indigo-300/35">
        &lt;/&gt;
      </div>
      <div className="absolute right-6 top-3 h-14 w-16 rotate-6 rounded-xl border border-white/10 bg-white/[0.03] p-2 space-y-1.5">
        <span className="block h-1 w-8 rounded bg-indigo-300/20" />
        <span className="block h-1 w-10 rounded bg-indigo-300/15" />
        <span className="block h-1 w-6 rounded bg-indigo-300/15" />
      </div>
      <svg viewBox="0 0 80 80" className="relative size-20 drop-shadow-[0_0_18px_rgba(244,63,94,0.35)]">
        <defs>
          <linearGradient id="failFaceGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="55%" stopColor="#ec4899" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        <circle cx="40" cy="40" r="32" fill="none" stroke="url(#failFaceGrad)" strokeWidth="4" />
        <circle cx="29" cy="33" r="3" fill="url(#failFaceGrad)" />
        <circle cx="51" cy="33" r="3" fill="url(#failFaceGrad)" />
        <path d="M 27 52 Q 40 41 53 52" fill="none" stroke="url(#failFaceGrad)" strokeWidth="4" strokeLinecap="round" />
      </svg>
    </div>
  );
}
