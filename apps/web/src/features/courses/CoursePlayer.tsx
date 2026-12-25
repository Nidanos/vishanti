"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Circle } from "lucide-react";
import type { GuidedCourse, GuidedProgress } from "@ai-tutor/types";
import Markdown from "@/components/ui/Markdown";
import { useAuth } from "@/features/auth/AuthProvider";
import { errorMessage } from "@/lib/api/client";
import { getCourse } from "./api";
import ModuleQuiz from "./ModuleQuiz";

const clock = (seconds: number) => {
  const [h, m, s] = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  return `${h ? `${h}:${String(m).padStart(2, "0")}` : m}:${String(s).padStart(2, "0")}`;
};

export default function CoursePlayer({ courseId }: { courseId: string }) {
  const { user } = useAuth();
  const [course, setCourse] = useState<GuidedCourse | null>(null);
  const [current, setCurrent] = useState(0);
  const [error, setError] = useState("");
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    getCourse(courseId).then(({ course: loaded }) => {
      if (!active) return;
      const done = new Set(loaded.progress.map((p) => p.module));
      setCourse(loaded);
      setCurrent(Math.max(0, loaded.modules.findIndex((_, i) => !done.has(i)))); // carry on where they stopped
    }).catch((cause: unknown) => { if (active) setError(errorMessage(cause, "Couldn't load this course. Please try again.")); });
    return () => { active = false; };
  }, [courseId]);

  const back = <Link href="/courses/video" className="inline-flex items-center gap-2 text-sm text-indigo-200 hover:text-white"><ArrowLeft size={16} /> Your video courses</Link>;
  if (error) return <div className="space-y-4 text-white">{back}<p role="alert" className="text-rose-200">{error}</p></div>;
  if (!course) return <p role="status" className="text-sm text-indigo-300">Loading course…</p>;
  const lesson = course.modules[current];
  if (!lesson) return <div className="space-y-4 text-white">{back}<p>{course.failReason ?? "Your AI is still writing this course."}</p></div>;

  const scores = new Map(course.progress.map((p) => [p.module, p]));
  const open = (module: number) => {
    setCurrent(module);
    top.current?.scrollIntoView({ block: "start" });
  };
  const finished = (progress: GuidedProgress) =>
    setCourse({ ...course, progress: [...course.progress.filter((p) => p.module !== progress.module), progress] });

  return (
    <div ref={top} className="min-w-0 space-y-5 pb-6 text-white">
      {back}
      <header>
        <h1 dir="auto" className="break-words text-3xl font-bold">{course.title}</h1>
        <p className="mt-2 text-sm text-indigo-300">
          Drafted by AI from a video, not reviewed: check important things yourself.{" "}
          <a href={course.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">Watch the video</a>
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
        <nav aria-label="Modules" className="self-start rounded-2xl border border-indigo-400/20 bg-[#111c40]/75 p-3">
          <p className="px-2 pb-2 text-xs text-indigo-300">{scores.size} of {course.modules.length} done</p>
          <ol className="max-h-52 space-y-1 overflow-y-auto lg:max-h-none">
            {course.modules.map((m, i) => (
              <li key={i}>
                <button type="button" onClick={() => open(i)} aria-current={i === current ? "step" : undefined} className={`flex w-full items-start gap-2 rounded-lg px-2 py-2 text-left text-sm ${i === current ? "bg-violet-500/20 text-white" : "text-indigo-200 hover:bg-white/5"}`}>
                  {scores.has(i) ? <CheckCircle2 size={16} aria-label="Done" className="mt-0.5 shrink-0 text-emerald-300" /> : <Circle size={16} aria-hidden className="mt-0.5 shrink-0 text-indigo-400" />}
                  <span dir="auto" className="min-w-0 break-words">{m.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <article dir="auto" className="min-w-0 space-y-5 rounded-2xl border border-blue-800/80 bg-gradient-to-br from-blue-950/90 to-indigo-950/80 p-5 sm:p-6">
          <header>
            <p className="text-xs text-blue-300">Module {current + 1} of {course.modules.length}</p>
            <h2 className="mt-1 break-words text-2xl font-bold">{lesson.title}</h2>
            {lesson.startSeconds !== null && <a href={`${course.sourceUrl}&t=${lesson.startSeconds}s`} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-violet-300 underline">Watch this part at {clock(lesson.startSeconds)}</a>}
          </header>
          <Markdown text={lesson.bodyMd} className="break-words text-[15px] leading-7 text-indigo-100" />
          <ModuleQuiz key={current} courseId={course.id} module={current} quiz={lesson.quiz} onFinished={finished} />
          <div className="flex flex-wrap items-center justify-end gap-4 border-t border-indigo-400/15 pt-4 empty:hidden">
            {user?.tutorOpen && <Link href={`/tutor?goal=${encodeURIComponent(`${lesson.title} (${course.title})`)}`} className="mr-auto text-sm text-violet-300 underline">Go deeper with the tutor</Link>}
            {current < course.modules.length - 1 && (
              <button type="button" onClick={() => open(current + 1)} className="inline-flex items-center gap-2 rounded-xl border border-indigo-400/30 px-4 py-2.5 text-sm font-semibold hover:bg-white/5">Next module <ArrowRight size={16} /></button>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
