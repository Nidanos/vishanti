import { Bell, ChevronDown, Search } from "lucide-react";
import { Icon } from "@/components/ui/Icon";
import { useAuth } from "@/features/auth/AuthProvider";

/** Full-width top header bar matching the Image 2 practice loading view. */
export default function PracticeLoadingHeader() {
  const { user } = useAuth();
  const displayName = user?.displayName || "Learner";

  return (
    <header className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-4 px-5 py-4 sm:px-8">
      <div className="flex shrink-0 items-center gap-3">
        <span className="grid size-11 place-items-center rounded-xl bg-white text-violet-600 shadow-lg">
          <Icon name="sparkle" size={23} />
        </span>
        <div>
          <strong className="block text-base font-bold text-white leading-tight">Vishanti</strong>
          <small className="text-[11px] text-indigo-200/75">Learn. Build. Go Further.</small>
        </div>
      </div>

      <div className="hidden max-w-[600px] flex-1 items-center justify-end rounded-2xl border border-indigo-400/20 bg-[#131b45]/60 p-1.5 backdrop-blur-md md:flex">
        <div className="flex w-64 items-center gap-2.5 rounded-xl border border-indigo-400/15 bg-[#1b2459]/70 px-3.5 py-2 text-xs text-indigo-200/80">
          <Search size={15} className="shrink-0 text-indigo-300" />
          <span className="truncate">Search skills, topics...</span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span className="relative grid size-10 place-items-center rounded-xl text-indigo-200">
          <Bell size={20} />
          <span className="absolute right-2 top-2 size-2 rounded-full bg-pink-500 ring-2 ring-[#0c1232]" />
        </span>
        <div className="flex items-center gap-2.5 rounded-full border border-indigo-400/20 bg-[#151e4a]/75 py-1 pl-1.5 pr-3">
          <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-purple-700 text-sm font-semibold text-white">
            {displayName.charAt(0).toUpperCase()}
          </span>
          <span className="hidden text-xs font-medium text-white sm:block">{displayName}</span>
          <ChevronDown size={14} className="hidden text-indigo-200 sm:block" />
        </div>
      </div>
    </header>
  );
}
