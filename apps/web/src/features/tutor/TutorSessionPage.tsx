"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { TutorAnswer, TutorSession } from "@ai-tutor/types";
import { errorMessage } from "@/lib/api/client";
import AnswerForm from "./AnswerForm";
import { answerTutor, getTutorSession } from "./api";
import StepMark from "./StepMark";
import TutorTurnCard from "./TutorTurnCard";

export default function TutorSessionPage({ sessionId }: { sessionId: string }) {
  const [session, setSession] = useState<TutorSession | null>(null);
  const [error, setError] = useState("");
  const latest = useRef<HTMLElement>(null);
  const turnCount = session?.turns.length;

  useEffect(() => {
    let active = true;
    getTutorSession(sessionId).then((v) => { if (active) setSession(v.session); })
      .catch((cause: unknown) => { if (active) setError(errorMessage(cause, "Couldn't load this session. Please try again.")); });
    return () => { active = false; };
  }, [sessionId]);

  // Straight to the newest turn, on opening and after each answer.
  useEffect(() => { latest.current?.scrollIntoView({ block: "start" }); }, [turnCount]);

  const back = <Link href="/tutor" className="inline-flex items-center gap-2 text-sm text-indigo-200 hover:text-white"><ArrowLeft size={16} /> All sessions</Link>;
  if (error) return <div className="space-y-4 text-white">{back}<p role="alert" className="text-rose-200">{error}</p></div>;
  if (!session) return <p role="status" className="text-sm text-indigo-300">Loading session…</p>;

  const send = async (answer: TutorAnswer) => setSession((await answerTutor(session.id, answer)).session);

  return (
    <div className="min-w-0 space-y-5 pb-6 text-white">
      {back}
      <h1 dir="auto" className="break-words text-2xl font-bold sm:text-3xl">{session.goal}</h1>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_250px]">
        <ol className="min-w-0 space-y-4">
          {session.turns.map((turn, i) => {
            const newest = i === session.turns.length - 1;
            return (
              <li key={turn.seq}>
                <TutorTurnCard turn={turn} plan={session.plan} ref={newest ? latest : undefined}>
                  {newest && session.nextGoals.length > 0 && (
                    <div className="border-t border-indigo-400/15 pt-4">
                      <h2 className="text-sm font-semibold">Learn next</h2>
                      <ul className="mt-2 space-y-2">
                        {session.nextGoals.map((goal) => <li key={goal}><Link href={`/tutor?goal=${encodeURIComponent(goal)}`} className="text-sm leading-6 text-violet-300 underline">{goal}</Link></li>)}
                      </ul>
                    </div>
                  )}
                  {newest && turn.phase !== "done" && <AnswerForm turn={turn} onAnswer={send} />}
                </TutorTurnCard>
              </li>
            );
          })}
        </ol>

        <aside aria-label="Plan" className="order-first self-start rounded-2xl border border-indigo-400/20 bg-[#111c40]/75 p-4 lg:sticky lg:top-4 lg:order-none">
          <h2 className="text-sm font-semibold">Your plan</h2>
          {session.plan.length === 0 && <p className="mt-2 text-sm text-indigo-200">Three questions first. Your plan comes after them.</p>}
          <ol className="mt-2 space-y-2">
            {session.plan.map((step, i) => <li key={i} className="flex items-start gap-2 text-sm leading-6"><StepMark state={step.state} /><span dir="auto" className="min-w-0 break-words text-indigo-100">{step.title}</span></li>)}
          </ol>
        </aside>
      </div>
    </div>
  );
}
