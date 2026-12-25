import { Check, Send } from "lucide-react";
import SparkleStar from "./SparkleStar";

type Props = { visible: boolean; step: 0 | 1 | 2 | 3 };

const STEPS = ["Sending your code", "Running tests", "Evaluating..."] as const;

/** Centered frosted-glass Submitting popup modal matching the uploaded mock. */
export default function SubmittingModal({ visible, step }: Props) {
  if (!visible) return null;

  return (
    <div role="dialog" aria-modal="true" aria-label="Submitting solution" className="fixed inset-0 z-50 flex items-center justify-center bg-[#06091e]/55 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-[340px] rounded-3xl border border-[#43539e]/60 bg-gradient-to-b from-[#1a2258]/95 via-[#141a46]/95 to-[#12163b]/98 px-6 py-7 text-center shadow-[0_24px_80px_rgba(4,8,28,0.85)] backdrop-blur-2xl">
        <div className="relative mx-auto flex size-16 items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-[#6366f1]/30 blur-xl" aria-hidden="true" />
          <SparkleStar className="absolute -left-3 top-0 size-3 text-[#60a5fa] animate-pulse" />
          <SparkleStar className="absolute -right-2 bottom-1 size-3.5 text-[#a78bfa] animate-pulse" />
          <svg viewBox="0 0 64 64" className="absolute inset-0 size-full animate-spin" style={{ animationDuration: "2.2s" }} aria-hidden="true">
            <defs>
              <linearGradient id="subRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#818cf8" />
                <stop offset="100%" stopColor="#c084fc" />
              </linearGradient>
            </defs>
            <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(99,102,241,0.22)" strokeWidth="4" />
            <circle cx="32" cy="32" r="28" fill="none" stroke="url(#subRingGrad)" strokeWidth="4" strokeDasharray="110 70" strokeLinecap="round" />
          </svg>
          <div className="relative grid size-12 place-items-center rounded-full bg-[#192256]/80">
            <Send size={21} className="text-white -translate-x-0.5 translate-y-0.5" />
          </div>
        </div>

        <h2 className="mt-4 text-xl font-bold tracking-tight text-white">Submitting...</h2>
        <p className="mt-1 text-xs sm:text-[13px] text-[#94a3b8]">Evaluating your solution...</p>

        <div className="relative mt-5 space-y-2.5 text-left">
          <div className="pointer-events-none absolute bottom-5 left-[24px] top-5 w-px border-l border-dashed border-[#6366f1]/60" aria-hidden="true" />
          {STEPS.map((label, idx) => {
            const done = step > idx;
            const active = step === idx;
            return (
              <div key={label} className="relative flex items-center justify-between rounded-xl border border-[#3b4b94]/50 bg-[#182154]/70 px-3.5 py-2.5 backdrop-blur">
                <div className="flex items-center gap-3">
                  <span className={`relative z-10 size-5 rounded-full border-2 bg-[#16204f] ${done || active ? "border-[#60a5fa] shadow-[0_0_10px_rgba(96,165,250,0.65)]" : "border-[#475569]/60"}`} />
                  <span className="text-xs sm:text-[13px] font-medium text-[#e2e8f0]">{label}</span>
                </div>
                {done ? (
                  <Check size={14} className="text-[#a5b4fc]" />
                ) : active ? (
                  <span className="size-4 rounded-full border-2 border-[#6366f1]/30 border-t-[#e2e8f0] animate-spin" />
                ) : (
                  <span className="size-1.5 rounded-full bg-[#475569]" />
                )}
              </div>
            );
          })}
        </div>

        <p className="mt-5 text-xs text-[#94a3b8]">Almost there!</p>
      </div>
    </div>
  );
}
