import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, X } from "lucide-react";
import type { Attempt, Exercise, Hint } from "@ai-tutor/types";
import Markdown from "@/components/ui/Markdown";
import HintBulbIcon from "./HintBulbIcon";
import { buildHintConsiderations } from "./hint.utils";

type Props = {
  open: boolean; onClose: () => void; hints: Hint[]; exercise: Exercise | null;
  attempt: Attempt | null; loading: boolean; error: string; onNextHint: () => void; onTutor?: () => void;
};

/** Slide-out right-side hint drawer matching Image 2 mock. */
export default function HintDrawer({ open, onClose, hints, exercise, attempt, loading, error, onNextHint, onTutor }: Props) {
  const latestHint = hints[hints.length - 1];
  const steps = buildHintConsiderations(hints, exercise);
  const canRevealMore = Boolean(attempt && attempt.status === "active" && attempt.hintLevel < attempt.hintCeiling);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <>
      <div onClick={onClose} className={`fixed inset-0 z-40 bg-[#04081a]/45 backdrop-blur-[1px] transition-opacity duration-300 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`} />
      <aside inert={!open} role="dialog" aria-modal="true" aria-label="Hint" className={`fixed right-0 top-0 sm:top-20 bottom-0 z-50 flex w-full max-w-[370px] flex-col border-l border-t border-[#253570]/80 bg-gradient-to-b from-[#141d4a]/98 via-[#0e1538]/98 to-[#090e28]/98 sm:rounded-tl-3xl shadow-[-16px_0_48px_rgba(4,8,24,0.85)] backdrop-blur-2xl transition-transform duration-300 ease-out ${open ? "translate-x-0" : "translate-x-full pointer-events-none"}`}>
        <div className="flex items-center justify-between border-b border-[#253570]/60 px-6 py-4">
          <div className="flex items-center gap-2.5"><HintBulbIcon size="sm" /><h2 className="text-lg font-semibold text-white">Hint</h2></div>
          <button type="button" onClick={onClose} aria-label="Close hint drawer" className="rounded-lg p-1 text-[#94a3b8] hover:bg-white/5 hover:text-white transition-colors"><X size={18} /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          <div className="rounded-2xl border border-[#6366f1]/40 bg-gradient-to-br from-[#232761]/90 to-[#181b48]/95 p-4 shadow-lg">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 rounded-xl border border-[#6366f1]/30 bg-[#2d2c6d]/85 px-3 py-1.5 text-xs font-semibold text-white"><HintBulbIcon size="xs" /> Hint</span>
              {latestHint && <span className="text-[11px] font-medium text-[#94a3b8]">Level {latestHint.level} / {latestHint.ceiling}</span>}
            </div>
            {loading && !latestHint ? <p className="mt-3 text-sm text-[#cbd5e1] animate-pulse">Generating hint…</p> : error && !latestHint ? <p className="mt-3 text-sm text-rose-300">{error}</p> : latestHint ? <Markdown text={latestHint.bodyMd} className="mt-3 text-sm leading-relaxed text-[#e2e8f0]" /> : <p className="mt-3 text-sm text-[#cbd5e1]">{canRevealMore ? "Click below to reveal a hint for this challenge." : (exercise?.skill.description || "All hints for this attempt have been unlocked. Review the steps below.")}</p>}
          </div>
          {(latestHint?.source === "generic" || latestHint?.source === "frozen") && (
            <p className="rounded-xl border border-[#253570]/60 bg-[#131a42]/80 px-3.5 py-3 text-xs text-[#cbd5e1]">
              This is a stored hint. <Link href="/account" className="font-semibold text-[#a5b4fc] underline">Add your AI key</Link> for hints about your own code.
            </p>
          )}
          <div>
            <h3 className="text-sm font-semibold text-white">Still thinking?</h3>
            <p className="mt-0.5 text-xs text-[#94a3b8]">Here are some things to consider:</p>
            <div className="mt-3 space-y-2.5">
              {steps.map((step, idx) => (
                <div key={idx} className="flex items-start gap-3 rounded-xl border border-[#253570]/60 bg-[#131a42]/80 px-3.5 py-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-md bg-[#252c64] text-xs font-semibold text-[#a5b4fc]">{idx + 1}</span>
                  <Markdown text={step} className="text-xs sm:text-[13px] leading-relaxed text-[#cbd5e1]" />
                </div>
              ))}
            </div>
            {canRevealMore && (
              <button type="button" onClick={onNextHint} disabled={loading} className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#253570]/80 bg-[#121942]/80 py-2 text-xs font-medium text-[#a5b4fc] hover:border-[#6366f1] hover:text-white disabled:opacity-50 transition-colors">
                <Sparkles size={13} /> {loading ? "Loading next hint…" : "Reveal Next Hint"}
              </button>
            )}
          </div>
        </div>
        <div className="space-y-3 border-t border-[#253570]/50 p-5">
          {onTutor && <button type="button" onClick={onTutor} className="w-full text-center text-sm text-[#a5b4fc] underline">Unsure about the idea itself? Go over it with your tutor</button>}
          <button type="button" onClick={onClose} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3b82f6] via-[#6366f1] to-[#9333ea] py-3 px-4 text-sm font-semibold text-white shadow-[0_4px_20px_rgba(99,102,241,0.45)] hover:opacity-95 transition-all">
            <span>Continue Working</span><ArrowRight size={16} />
          </button>
        </div>
      </aside>
    </>
  );
}
