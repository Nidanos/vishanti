import type { ReactNode } from "react";

type Props = { badge: ReactNode; title: string; description: string; facts: string; current?: boolean; note: string; children: ReactNode };

export const CARD_ACTION = "block w-full rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3 text-center text-sm font-semibold transition hover:brightness-110 disabled:opacity-50";

/** One thing a learner can choose to learn. `children` is its button or link. */
export default function ChoiceCard({ badge, title, description, facts, current = false, note, children }: Props) {
  return (
    <li className={`flex min-w-0 flex-col rounded-2xl border bg-[#111c40]/75 p-5 ${current ? "border-violet-400/70" : "border-indigo-400/20"}`}>
      <div className="flex items-center justify-between gap-3">
        <span aria-hidden className="flex h-12 min-w-12 items-center justify-center rounded-xl bg-violet-500/20 px-2 font-mono text-sm font-bold text-violet-200">{badge}</span>
        {current && <span className="text-xs font-semibold text-emerald-300">Current course</span>}
      </div>
      <h2 className="mt-4 break-words text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-indigo-200">{description}</p>
      <p className="mt-3 text-xs text-indigo-300">{facts}</p>
      <div className="mt-auto pt-5">
        {children}
        <p className="mt-2 text-center text-xs text-indigo-300">{note}</p>
      </div>
    </li>
  );
}
