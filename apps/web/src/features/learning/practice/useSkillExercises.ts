import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { getSkillExercises } from "@/lib/api/learning";
import type { CourseSlug, SkillExerciseItem } from "@ai-tutor/types";

type Args = { courseSlug: CourseSlug; skillKey: string };

/** Loads the ordered problem list and lock states for one skill. */
export function useSkillExercises({ courseSlug, skillKey }: Args) {
  const [exercises, setExercises] = useState<SkillExerciseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getSkillExercises(courseSlug, skillKey);
      setExercises(res.exercises);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.body.message : "Couldn't load practice problems.");
    } finally {
      setLoading(false);
    }
  }, [courseSlug, skillKey]);

  useEffect(() => { void load(); }, [load]);

  return { exercises, loading, error, reload: load };
}
