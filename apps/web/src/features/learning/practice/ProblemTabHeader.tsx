export type ProblemTab = "problem" | "examples" | "constraints";

type Props = {
  activeTab: ProblemTab;
  onChange: (tab: ProblemTab) => void;
};

const TABS: Array<{ id: ProblemTab; label: string }> = [
  { id: "problem", label: "Problem" },
  { id: "examples", label: "Examples" },
  { id: "constraints", label: "Constraints" },
];

/** Sleek navigation bar for problem specification matching Image 2. */
export default function ProblemTabHeader({ activeTab, onChange }: Props) {
  return (
    <div className="border-b border-[#1e2958]/60">
      <nav aria-label="Problem Details" className="flex space-x-8 sm:space-x-10">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={`relative px-1 pb-3 text-sm font-medium transition-colors ${
                isActive ? "text-white" : "text-[#94a3b8] hover:text-white"
              }`}
            >
              {tab.label}
              {isActive && (
                <span className="absolute -inset-x-2 bottom-0 h-[2.5px] rounded-full bg-gradient-to-r from-[#6366f1] via-[#8b5cf6] to-[#a855f7] shadow-[0_0_10px_rgba(139,92,246,0.65)]" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
