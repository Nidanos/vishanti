import { useState } from "react";
import Link from "next/link";
import type { CourseSlug } from "@ai-tutor/types";
import { useAuth } from "@/features/auth/AuthProvider";
import { errorMessage } from "@/lib/api/client";
import { COURSES } from "@/lib/courses";
import { switchCourse } from "../api";

const ACTION = "shrink-0 rounded-xl border border-[#2a3875]/80 bg-[#131b45] px-4 py-2 text-xs font-semibold text-[#e2e8f0] hover:border-[#818cf8] hover:text-white disabled:opacity-50";

/** Switches between placed courses at once; a course without a placement opens its test first. */
export default function CoursePicker({ current }: { current: CourseSlug }) {
  const { user, reloadUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function change(course: CourseSlug) {
    setBusy(true); setError("");
    try {
      await switchCourse(course);
      await reloadUser();
    } catch (cause) { setError(errorMessage(cause, "Couldn't switch course. Please try again.")); }
    finally { setBusy(false); }
  }

  return (
    <ul className="mt-4 space-y-3">
      {COURSES.map(({ slug, title, description }) => (
        <li key={slug} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#2a3875]/60 bg-[#0d1338]/75 p-4">
          <div className="min-w-0 flex-1 basis-48">
            <h3 className="text-sm font-semibold text-white">{title}</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-[#94a3b8]">{description}</p>
          </div>
          {slug === current ? (
            <span className="text-xs font-semibold text-emerald-300">Current course</span>
          ) : user?.placedCourses.includes(slug) ? (
            <button type="button" disabled={busy} onClick={() => void change(slug)} className={ACTION}>Switch to {title}</button>
          ) : (
            <Link href={`/diagnostic?course=${slug}`} className={ACTION}>Take its placement test</Link>
          )}
        </li>
      ))}
      {error && <li role="alert" className="text-sm text-rose-200">{error}</li>}
    </ul>
  );
}
