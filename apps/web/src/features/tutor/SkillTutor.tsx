import { useEffect, useRef, useState, type FormEvent } from "react";
import type { TutorAnswer, TutorSession } from "@ai-tutor/types";
import LanguageField, { useLearningLanguage } from "@/components/ui/LanguageField";
import AiKeyNeeded from "@/features/account/components/AiKeyNeeded";
import { useAiKey } from "@/features/account/useAiKey";
import { useAuth } from "@/features/auth/AuthProvider";
import { errorMessage } from "@/lib/api/client";
import AnswerForm from "./AnswerForm";
import { answerTutor, getSkillTutor, startSkillTutor } from "./api";
import StepMark from "./StepMark";
import TutorTurnCard from "./TutorTurnCard";

const PRIMARY = "rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3 text-sm font-semibold disabled:opacity-50";

type Props = { skillId: string; skillName: string; startOpen?: boolean; onPractice?: () => void };

/** The tutor inside a skill's lesson and its practice (ADR-0030): both show the same session. */
export default function SkillTutor(props: Props) {
  const { user } = useAuth();
  return user?.tutorOpen ? <OpenTutor key={props.skillId} {...props} /> : null;
}

function OpenTutor({ skillId, skillName, startOpen = false, onPractice }: Props) {
  const { aiKey } = useAiKey();
  const { language, setLanguage, remember } = useLearningLanguage();
  const [session, setSession] = useState<TutorSession | null>();
  const [open, setOpen] = useState(startOpen);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const panel = useRef<HTMLElement>(null);
  const newest = useRef<HTMLElement>(null);
  const shown = session !== undefined && aiKey !== undefined;

  useEffect(() => {
    let active = true;
    getSkillTutor(skillId).then((v) => { if (active) setSession(v.session); })
      .catch((cause: unknown) => { if (active) setError(errorMessage(cause, "Couldn't load your tutor. Reload the page to try again.")); });
    return () => { active = false; };
  }, [skillId]);

  // Opened from practice, it is below the exercise: bring it into view once there is something to see.
  useEffect(() => { if (startOpen && shown) panel.current?.scrollIntoView({ block: "start" }); }, [startOpen, shown]);

  async function start(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      setSession((await startSkillTutor(skillId, language.trim())).session);
      remember();
      setOpen(true);
    } catch (cause) {
      setError(errorMessage(cause, "Couldn't start the tutor. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  const send = async (answer: TutorAnswer) => {
    setSession((await answerTutor(session!.id, answer)).session);
    window.setTimeout(() => newest.current?.scrollIntoView({ block: "start" }), 0); // after the new turn is drawn
  };

  const failure = error && <p role="alert" className="mt-3 text-sm text-rose-200">{error}</p>;
  if (session === undefined || aiKey === undefined) return failure || null;
  const done = session?.phase === "done";
  const last = session?.turns.at(-1);
  const earlier = session?.turns.slice(0, -1) ?? [];

  return (
    <section ref={panel} aria-label="Tutor" className="scroll-mt-4 space-y-4 rounded-2xl border border-violet-400/30 bg-violet-500/[.07] p-5 text-white">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold">{done ? `You worked through ${skillName} with your tutor` : `Learn ${skillName} with your tutor`}</h2>
          {!open && <p className="mt-1 text-sm text-indigo-200">{session ? (done ? "Look back at it, or put it into practice." : "Carry on where you stopped.") : "A few questions first, then one step at a time in your language: predict, see why, check. It never changes your scores."}</p>}
        </div>
        {session && <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className={open ? "text-sm text-indigo-200 underline" : PRIMARY}>{open ? "Hide" : done ? "Look back" : "Carry on"}</button>}
      </header>

      {(!session || (open && done)) && (aiKey?.status === "ok" ? (
        <form onSubmit={start} className="flex flex-wrap items-end gap-3">
          <div className="w-52"><LanguageField value={language} onChange={setLanguage} /></div>
          <button type="submit" disabled={busy} className={PRIMARY}>{busy ? "Preparing your first question…" : done ? "Go through it again" : "Start"}</button>
        </form>
      ) : <AiKeyNeeded aiKey={aiKey} why="The tutor runs on your own AI key. A free Groq or Google Gemini key works." />)}
      {failure}

      {open && session && last && (
        <>
          {session.plan.length > 0 && (
            <ol aria-label="Your plan" className="flex flex-wrap gap-x-5 gap-y-1">
              {session.plan.map((step, i) => <li key={i} className="flex items-start gap-1.5 text-sm leading-6 text-indigo-100"><StepMark state={step.state} /><span dir="auto">{step.title}</span></li>)}
            </ol>
          )}
          {earlier.length > 0 && (
            <details>
              <summary className="cursor-pointer text-sm text-indigo-200">Earlier in this session ({earlier.length})</summary>
              <div className="mt-3 space-y-4">{earlier.map((turn) => <TutorTurnCard key={turn.seq} turn={turn} plan={session.plan} />)}</div>
            </details>
          )}
          <TutorTurnCard key={last.seq} turn={last} plan={session.plan} ref={newest}>
            {!done && <AnswerForm turn={last} onAnswer={send} />}
            {done && onPractice && <button type="button" onClick={onPractice} className={PRIMARY}>Now practise it</button>}
          </TutorTurnCard>
        </>
      )}
    </section>
  );
}
