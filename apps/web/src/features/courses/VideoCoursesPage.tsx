"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { GuidedCourseSummary } from "@ai-tutor/types";
import { errorMessage } from "@/lib/api/client";
import { getCourses, removeCourse } from "./api";
import CourseCard from "./CourseCard";
import VideoCourseForm from "./VideoCourseForm";

const POLL_MS = 5_000;

export default function VideoCoursesPage() {
  const [courses, setCourses] = useState<GuidedCourseSummary[] | null>(null);
  const [error, setError] = useState("");
  const drafting = courses?.some((c) => c.status === "drafting") ?? false;

  const load = useCallback(async () => {
    try {
      setCourses((await getCourses()).courses);
      setError("");
    } catch (cause) {
      setError(errorMessage(cause, "Couldn't load your courses. Please try again."));
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  // A course being drafted is ready in minutes: keep looking until it is.
  useEffect(() => {
    if (!drafting) return;
    const timer = window.setInterval(() => { void load(); }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [drafting, load]);

  async function remove(course: GuidedCourseSummary) {
    if (!window.confirm(`Delete “${course.title}” and your progress in it?`)) return;
    try {
      await removeCourse(course.id);
      await load();
    } catch (cause) {
      setError(errorMessage(cause, "Couldn't delete the course. Please try again."));
    }
  }

  return (
    <div className="min-w-0 space-y-6 pb-6 text-white">
      <Link href="/courses" className="inline-flex items-center gap-2 text-sm text-indigo-200 hover:text-white"><ArrowLeft size={16} /> All courses</Link>
      <header>
        <h1 className="text-3xl font-bold sm:text-4xl">Build your own course</h1>
        <p className="mt-2 text-indigo-200">Learn from a video in short modules, each with a quiz. They don&apos;t change your skill scores: those come only from code you write in Learn.</p>
      </header>
      <VideoCourseForm onRequested={() => void load()} />
      {error && <p role="alert" className="text-sm text-rose-200">{error} <button type="button" onClick={() => void load()} className="underline">Try again</button></p>}
      {!courses && !error && <p role="status" className="text-sm text-indigo-300">Loading courses…</p>}
      {courses && courses.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">Your video courses</h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{courses.map((c) => <CourseCard key={c.id} course={c} onRemove={(x) => void remove(x)} />)}</div>
        </section>
      )}
    </div>
  );
}
