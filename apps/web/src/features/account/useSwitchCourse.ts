import { useState } from "react";
import type { CourseSlug } from "@ai-tutor/types";
import { useAuth } from "@/features/auth/AuthProvider";
import { errorMessage } from "@/lib/api/client";
import { switchCourse } from "./api";

/** Makes a course the learner is placed in their current one. `change` resolves to whether it worked. */
export function useSwitchCourse() {
  const { reloadUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function change(course: CourseSlug) {
    setBusy(true); setError("");
    try {
      await switchCourse(course);
      await reloadUser();
      return true;
    } catch (cause) {
      setError(errorMessage(cause, "Couldn't switch course. Please try again."));
      return false;
    } finally { setBusy(false); }
  }

  return { change, busy, error };
}
