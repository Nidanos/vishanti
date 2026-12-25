"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import type { TutorOverview, TutorSessionSummary } from "@ai-tutor/types";
import { errorMessage } from "@/lib/api/client";
import { getTutorOverview, removeTutorSession } from "./api";
import GoalForm from "./GoalForm";
import ReviewCard from "./ReviewCard";
import StepMark from "./StepMark";

const card = "rounded-2xl border border-indigo-400/20 bg-[#111c40]/75 p-5";

export default function TutorHome({ initialGoal }: { initialGoal: string }) {
  const [data, setData] = useState<TutorOverview | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setData(await getTutorOverview());
      setError("");
    } catch (cause) {
      setError(errorMessage(cause, "Couldn't load your sessions. Please try again."));
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  async function remove(session: TutorSessionSummary) {
    if (!window.confirm(`Delete the session “${session.goal}”? The tutor also forgets what you learned in it.`)) return;
    try {
      await removeTutorSession(session.id);
      await load();
    } catch (cause) {
      setError(errorMessage(cause, "Couldn't delete the session. Please try again."));
    }
  }

  return (
    <div className="min-w-0 space-y-6 pb-6 text-white">
      <header>
        <Link href="/courses" className="text-sm text-indigo-200 hover:text-white">← All courses</Link>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Learn any topic</h1>
        <p className="mt-2 text-indigo-200">Your tutor, for anything outside your course. It runs on your own AI. It doesn&apos;t change your skill scores, and it can be wrong: check important things yourself.</p>
      </header>
      {error && <p role="alert" className="text-sm text-rose-200">{error} <button type="button" onClick={() => void load()} className="underline">Try again</button></p>}
      {!data && !error && <p role="status" className="text-sm text-indigo-300">Loading…</p>}
      {data && (
        <>
          {data.toReview > 0 && <ReviewCard count={data.toReview} />}
          <GoalForm key={initialGoal} initialGoal={initialGoal} />
          {data.sessions.length > 0 && (
            <section className={card}>
              <h2 className="text-lg font-semibold">Your sessions</h2>
              <ul className="mt-2 divide-y divide-indigo-400/15">
                {data.sessions.map((s) => (
                  <li key={s.id} className="flex items-center gap-3 py-3">
                    <Link dir="auto" href={`/tutor/${s.id}`} className="min-w-0 flex-1 break-words text-sm font-medium hover:underline">{s.goal}</Link>
                    <span className="shrink-0 text-xs text-indigo-300">{s.language !== "English" && `${s.language} · `}{s.phase === "done" ? "Finished" : "In progress"}</span>
                    <button type="button" aria-label={`Delete ${s.goal}`} title="Delete" onClick={() => void remove(s)} className="shrink-0 rounded-lg p-2 text-indigo-300 hover:bg-white/5 hover:text-rose-200"><Trash2 size={16} /></button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {data.ideas.length > 0 && (
            <section className={card}>
              <h2 className="text-lg font-semibold">What you&apos;ve worked through</h2>
              <p className="mt-1 text-sm text-indigo-300">Your next session builds on this, and each idea comes back for review before you forget it.</p>
              <ul className="mt-3 space-y-3">
                {data.ideas.map((idea, i) => <li key={i} className="flex items-start gap-2 text-sm leading-6"><StepMark state={idea.state} /><span dir="auto" className="min-w-0 break-words text-indigo-100">{idea.idea}</span></li>)}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
