import HintBulbIcon from "./HintBulbIcon";

type Props = {
  tipText?: string | null;
};

/** Pro tip callout card with glowing lightbulb before the tip matching Image 2. */
export default function ProblemTipCard({ tipText }: Props) {
  const content = tipText?.trim() || "Focus on writing clean, modular code with descriptive variable names and edge-case awareness.";

  return (
    <div className="mt-6 flex items-center gap-4 rounded-2xl border border-[#253570]/55 bg-[#121942]/65 px-5 py-4 shadow-lg">
      <HintBulbIcon size="md" />
      <div>
        <h4 className="text-sm font-semibold text-[#818cf8]">Tip</h4>
        <p className="mt-0.5 text-xs sm:text-[13px] leading-relaxed text-[#cbd5e1]">{content}</p>
      </div>
    </div>
  );
}
