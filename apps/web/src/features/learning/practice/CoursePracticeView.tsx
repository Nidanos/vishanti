import { useState } from "react";
import { useAuth } from "@/features/auth/AuthProvider";
import { getCourse } from "@/lib/courses";
import type { CourseSlug } from "@ai-tutor/types";
import SkillTutor from "@/features/tutor/SkillTutor";
import PracticeHeader from "./PracticeHeader";
import ProblemCard from "./ProblemCard";
import EditorCard from "./EditorCard";
import HintDrawer from "./HintDrawer";
import PracticeLoadingScreen from "./PracticeLoadingScreen";
import PracticeResultView from "./PracticeResultView";
import SubmittingModal from "./SubmittingModal";
import { useExerciseLoader } from "./useExerciseLoader";
import { useSubmissionFlow } from "./useSubmissionFlow";
import { useHintFlow } from "./useHintFlow";
import { usePracticeIntro } from "./usePracticeIntro";
import { useSubmittingOverlay } from "./useSubmittingOverlay";

type Props = { courseSlug: CourseSlug; courseTitle: string; topicName: string; subtopicName: string; initialExerciseId?: string; replay?: boolean; onNext?: (exerciseId: string) => void; onExit: () => void };

/** Full practice view with intro loader, submit modal, passed/failed results, and hint drawer. */
export default function CoursePracticeView({ courseSlug, courseTitle, topicName, subtopicName, initialExerciseId, replay = false, onNext, onExit }: Props) {
  const { user } = useAuth();
  const [hintOpen, setHintOpen] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);
  const loader = useExerciseLoader(courseSlug, initialExerciseId, replay);
  const intro = usePracticeIntro(loader.loading, `${courseSlug}:${initialExerciseId ?? ""}`);
  const sub = useSubmissionFlow();
  const subModal = useSubmittingOverlay(sub.view === "submitting");
  const attempt = loader.attempt;
  const hint = useHintFlow(loader.exercise?.id, attempt);
  const disabled = sub.view === "submitting" || sub.view === "pending" || attempt?.status !== "active";
  const canSubmit = Boolean(loader.exercise && attempt?.status === "active" && loader.answer.trim() && !disabled && !sub.result);
  const activeResult = subModal.visible ? null : sub.result;
  const isPassed = activeResult?.verdict === "AC";

  // The loaded exercise may be from another skill than the one this screen opened with.
  const skillName = loader.exercise?.skill.name ?? subtopicName;
  const topic = getCourse(courseSlug).topics.find((group) => group.subtopics.includes(skillName))?.name ?? topicName;

  // The idea, not the exercise: the tutor isn't told which exercise is open (ADR-0030).
  const openTutor = user?.tutorOpen ? () => { setHintOpen(false); setTutorOpen(true); } : undefined;

  const loadNext = async () => { setHintOpen(false); setTutorOpen(false); intro.restart(); sub.resetForNext(); hint.clear(); const id = await loader.load(); if (id) onNext?.(id); };
  const getHint = () => hint.getHint(loader.exercise, attempt, loader.answer, disabled, sub.setError, (lvl) => loader.setAttempt((o) => o ? { ...o, hintLevel: lvl } : o));
  const handleOpenHint = () => { setHintOpen(true); if (!attempt?.hintLevel) void getHint(); };
  const tryAgain = () => { sub.setResult(null); sub.setError(""); sub.setView("ready"); };
  const feedback = {
    error: subModal.visible ? "" : loader.error || sub.error, result: null, retryRequest: Boolean(sub.retryRequest), pendingId: Boolean(sub.pendingId),
    onRetry: () => void sub.retry(), onCheck: sub.checkAgain, onReload: () => void loadNext(), onTryAgain: tryAgain,
  };

  if (intro.showLoader) {
    return <PracticeLoadingScreen courseSlug={courseSlug} courseTitle={courseTitle} topicName={topicName} subtopicName={subtopicName} progress={intro.progress} onExit={onExit} />;
  }

  return (
    <div className="space-y-6">
      <PracticeHeader
        courseTitle={courseTitle} topicName={topic} subtopicName={skillName}
        exerciseTitle={loader.exercise?.title} promptSummary={loader.exercise?.skill.description ?? undefined}
        level={loader.exercise?.rung} totalLevels={5} passed={isPassed} showSummary={!activeResult} onExit={onExit}
      />
      {attempt?.status === "solved" && !sub.result && (
        <p role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-100">
          You've already solved this exercise.
          <button type="button" onClick={() => void loadNext()} className="font-semibold underline">Go to the next one</button>
        </p>
      )}
      {activeResult ? (
        <PracticeResultView result={activeResult} counted={attempt?.context !== "replay" && (attempt?.hintLevel ?? 0) < 5} onResubmit={() => void sub.submit(attempt, loader.answer)} onContinue={() => void loadNext()} onTryAgain={tryAgain} onHint={handleOpenHint} onTutor={openTutor} />
      ) : (
        <div className="grid items-stretch gap-6 lg:grid-cols-[1fr_1.15fr] xl:grid-cols-[1fr_1.2fr]">
          <ProblemCard exercise={loader.exercise} />
          <EditorCard
            courseSlug={courseSlug} exercise={loader.exercise} answer={loader.answer} setAnswer={loader.setAnswer}
            disabled={disabled} attempt={attempt} view={loader.loading ? "loading" : sub.view}
            hintLoading={hint.loading} hasHints={hint.hints.length > 0} canSubmit={canSubmit}
            onHint={handleOpenHint} onSubmit={() => void sub.submit(attempt, loader.answer)} feedback={feedback}
          />
        </div>
      )}
      {tutorOpen && loader.exercise && <SkillTutor skillId={loader.exercise.skill.id} skillName={loader.exercise.skill.name} startOpen />}
      <HintDrawer open={hintOpen} onClose={() => setHintOpen(false)} hints={hint.hints} exercise={loader.exercise} attempt={attempt} loading={hint.loading} error={sub.error} onNextHint={() => void getHint()} onTutor={openTutor} />
      <SubmittingModal visible={subModal.visible} step={subModal.step} />
    </div>
  );
}
