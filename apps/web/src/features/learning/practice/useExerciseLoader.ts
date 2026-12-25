import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { getExercise, getNextRecommendation } from "@/lib/api/learning";
import { readDraft, saveDraft } from "@/lib/drafts";
import type { Attempt, CourseSlug, Exercise } from "@ai-tutor/types";

export function useExerciseLoader(courseSlug: CourseSlug, initialExerciseId?: string, replay = false) {
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const useInitial = useRef(Boolean(initialExerciseId));
  const mounted = useRef(false);

  useEffect(() => {
    useInitial.current = Boolean(initialExerciseId);
  }, [initialExerciseId]);

  // Returns the id of the exercise it opened, if any.
  const load = useCallback(async (): Promise<string | undefined> => {
    setLoading(true); setError(""); setExercise(null); setAttempt(null); setAnswer("");
    try {
      let exerciseId = initialExerciseId && useInitial.current ? initialExerciseId : undefined;
      if (!exerciseId) {
        const next = await getNextRecommendation(courseSlug);
        if (!next.recommendation) {
          const prerequisites = next.waitingFor.map((item) => item.skill.name);
          setError(prerequisites.length
            ? `Complete these prerequisites first: ${prerequisites.join(", ")}.`
            : "This course is complete. No further exercise is currently recommended.");
          return;
        }
        exerciseId = next.recommendation.exerciseId ?? undefined;
        if (!exerciseId) { setError(next.recommendation.reason === "review"
          ? `${next.recommendation.skill.name} is due for a review, but you've solved every exercise we have for it. It stays cleared.`
          : `There's no new exercise for ${next.recommendation.skill.name} yet. Read its lesson in the meantime.`); return; }
      }
      const opened = await getExercise(exerciseId, replay && useInitial.current);
      if (!mounted.current) return;
      setExercise(opened.exercise); setAttempt(opened.attempt); // Rung 1 shows its program to read (starterCode); the answer is the predicted output.
      const draft = opened.attempt.status === "active" ? readDraft(opened.attempt.id) : null;
      setAnswer(draft ?? (opened.exercise.rung === 1 ? "" : opened.exercise.starterCode ?? ""));
      useInitial.current = false;
      return opened.exercise.id;
    } catch (cause) {
      if (mounted.current) setError(cause instanceof ApiError ? cause.body.message : "Couldn't load the exercise. Please try again.");
    } finally { if (mounted.current) setLoading(false); }
  }, [courseSlug, initialExerciseId, replay]);

  useEffect(() => {
    mounted.current = true;
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => { mounted.current = false; window.clearTimeout(timer); };
  }, [load]);

  const edit = (text: string) => { setAnswer(text); if (attempt?.status === "active") saveDraft(attempt.id, text); };

  return { exercise, attempt, answer, setAnswer: edit, setAttempt, loading, error, load };
}
