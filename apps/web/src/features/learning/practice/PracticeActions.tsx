import { Send } from "lucide-react";
import type { Attempt } from "@ai-tutor/types";
import type { PracticeView } from "./practice.types";
import HintBulbIcon from "./HintBulbIcon";

type Props = {
  attempt: Attempt | null;
  view: PracticeView;
  hintLoading: boolean;
  hasHints?: boolean;
  canSubmit: boolean;
  onHint: () => void;
  onSubmit: () => void;
};

/** Action controls for requesting hints and submitting answers matching Image 2. */
export default function PracticeActions({ attempt, view, hintLoading, hasHints, canSubmit, onHint, onSubmit }: Props) {
  const noHintsLeft = attempt ? attempt.hintLevel >= attempt.hintCeiling && !hasHints : true;
  const hintBlocked = !attempt || hintLoading || view === "submitting" || view === "pending" || (attempt.status !== "active" && !hasHints) || noHintsLeft;

  return (
    <div className="mt-4 grid grid-cols-2 gap-4 pt-2">
      <button
        type="button"
        onClick={onHint}
        disabled={hintBlocked}
        className="flex items-center justify-center gap-2 rounded-xl border border-[#253570]/90 bg-[#121942]/85 py-3 px-4 text-sm font-semibold text-white shadow-md transition-all hover:border-[#8b5cf6] hover:bg-[#182154] active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <HintBulbIcon size="xs" />
        <span>{hintLoading ? "Getting hint…" : "Need a Hint"}</span>
      </button>

      <button
        type="button"
        onClick={onSubmit}
        disabled={!canSubmit}
        className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563eb] via-[#6366f1] to-[#9333ea] py-3 px-6 text-sm font-semibold text-white shadow-[0_4px_20px_rgba(79,70,229,0.4)] transition-all hover:opacity-95 hover:shadow-[0_4px_25px_rgba(147,51,234,0.55)] active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <Send size={15} />
        <span>{view === "submitting" ? "Testing…" : "Submit"}</span>
      </button>
    </div>
  );
}
