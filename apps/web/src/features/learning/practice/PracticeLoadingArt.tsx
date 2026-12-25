import { Code2 } from "lucide-react";

type Props = { badgeText: string };

/** Centered orbital code-window illustration matching the Image 2 loading mock. */
export default function PracticeLoadingArt({ badgeText }: Props) {
  return (
    <div className="relative mx-auto mt-6 flex h-44 w-full max-w-[420px] select-none items-center justify-center">
      <div className="absolute size-48 rounded-full bg-[#6366f1]/25 blur-3xl" aria-hidden="true" />
      <div className="absolute h-24 w-[350px] -rotate-6 rounded-[100%] border border-[#818cf8]/40 shadow-[0_0_25px_rgba(99,102,241,0.25)]" aria-hidden="true" />

      <div className="relative z-10 flex h-32 w-52 sm:h-36 sm:w-56 flex-col overflow-hidden rounded-2xl border border-[#6366f1]/45 bg-gradient-to-b from-[#202a63]/55 to-[#12173d]/65 shadow-[0_16px_40px_rgba(37,99,235,0.25)] backdrop-blur-md">
        <div className="grid flex-1 place-items-center">
          <Code2 strokeWidth={1.9} className="size-12 sm:size-14 text-[#7c8ef8] drop-shadow-[0_0_16px_rgba(124,142,248,0.65)]" />
        </div>
      </div>

      <div className="absolute bottom-5 left-4 sm:left-7 z-20 grid size-14 -rotate-12 place-items-center rounded-2xl border border-white/25 bg-gradient-to-br from-[#6366f1] to-[#3b82f6] text-base font-extrabold text-white shadow-[0_10px_28px_rgba(79,70,229,0.6)]">
        {badgeText}
      </div>

      <div className="absolute bottom-3 right-1 sm:right-3 z-20 min-w-[146px] rounded-xl border border-[#6366f1]/40 bg-[#192256]/65 px-3.5 py-2.5 text-left font-mono text-[11px] leading-relaxed shadow-xl backdrop-blur-md">
        <div className="flex items-center justify-between gap-2 text-[#e2e8f0]">
          <span>void solve() {"{"}</span>
        </div>
        <span className="block pl-2 text-[#94a3b8]">// keep learning</span>
        <span className="block text-[#e2e8f0]">{"}"}</span>
      </div>
    </div>
  );
}
