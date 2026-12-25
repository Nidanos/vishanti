import Link from "next/link";
import { Trash2 } from "lucide-react";
import type { GuidedCourseSummary } from "@ai-tutor/types";

type Props = { course: GuidedCourseSummary; onRemove: (course: GuidedCourseSummary) => void };

export default function CourseCard({ course, onRemove }: Props) {
  const { id, title, summary, sourceUrl, status, failReason, language, moduleCount, doneCount } = course;
  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-indigo-400/20 bg-[#111c40]/75 p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 dir="auto" className="min-w-0 break-words text-lg font-semibold">{title}</h3>
        <button type="button" aria-label={`Delete ${title}`} title="Delete" onClick={() => onRemove(course)} className="shrink-0 rounded-lg p-2 text-indigo-300 hover:bg-white/5 hover:text-rose-200"><Trash2 size={16} /></button>
      </div>

      {status === "drafting" && <p role="status" className="mt-2 text-sm text-indigo-200">Your AI is working through the video{moduleCount > 0 && `: ${moduleCount} ${moduleCount === 1 ? "module" : "modules"} written so far`}. This can take a few minutes, and you can leave this page.</p>}
      {status === "failed" && <p className="mt-2 break-words text-sm text-amber-200">{failReason}</p>}
      {status !== "ready" && <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-3 self-start text-sm text-violet-300 underline">Open the video</a>}
      {status === "ready" && (
        <>
          <p dir="auto" className="mt-2 text-sm leading-6 text-indigo-200">{summary}</p>
          <p className="mt-2 text-xs text-indigo-300">{language !== "English" && `${language} · `}Drafted by AI, not reviewed</p>
          <div className="mt-auto flex items-center justify-between gap-3 pt-4">
            <span className="text-sm text-indigo-200">{doneCount} of {moduleCount} modules done</span>
            <Link href={`/courses/${id}`} className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-sm font-semibold">
              {doneCount === 0 ? "Start" : doneCount === moduleCount ? "Review" : "Continue"}
            </Link>
          </div>
        </>
      )}
    </article>
  );
}
