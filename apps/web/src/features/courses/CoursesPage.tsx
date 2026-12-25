"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Play } from "lucide-react";
import type { CourseSlug } from "@ai-tutor/types";
import { useSwitchCourse } from "@/features/account/useSwitchCourse";
import { useAuth } from "@/features/auth/AuthProvider";
import BeyondThePath from "@/features/tutor/BeyondThePath";
import { COURSES } from "@/lib/courses";
import ChoiceCard, { CARD_ACTION } from "./ChoiceCard";

/** Where a learner chooses what to learn. Every course in lib/courses.ts gets a card; Learn then opens the chosen one. */
export default function CoursesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { change, busy, error } = useSwitchCourse();

  async function open(course: CourseSlug) {
    if (await change(course)) router.push("/learn");
  }

  return (
    <div className="min-w-0 space-y-6 pb-6 text-white">
      <header>
        <h1 className="text-3xl font-bold sm:text-4xl">Courses</h1>
        <p className="mt-2 text-indigo-200">Choose what you want to learn. You can switch at any time, and your progress in each course is kept.</p>
      </header>
      {error && <p role="alert" className="text-sm text-rose-200">{error}</p>}
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {COURSES.map(({ slug, title, shortTitle, description, level, topics }) => {
          const current = slug === user?.placementCourse;
          const placed = user?.placedCourses.includes(slug);
          const skills = topics.reduce((sum, topic) => sum + topic.subtopics.length, 0);
          return (
            <ChoiceCard key={slug} badge={shortTitle} title={title} description={description} current={current}
              facts={[level, `${topics.length} topics`, `${skills} skills`].filter(Boolean).join(" · ")}
              note={current ? "Picks up where you left off" : placed ? "Makes this your current course" : "Starts with a short placement test"}>
              {current ? <Link href="/learn" className={CARD_ACTION}>Continue {shortTitle}</Link>
                : placed ? <button type="button" disabled={busy} onClick={() => void open(slug)} className={CARD_ACTION}>Switch to {shortTitle}</button>
                : <Link href={`/diagnostic?course=${slug}`} className={CARD_ACTION}>Start {shortTitle}</Link>}
            </ChoiceCard>
          );
        })}
        <ChoiceCard badge={<Play size={22} />} title="Build your own course" facts="Any topic · any language"
          description="Give a YouTube video, and your own AI turns it into short modules with a quiz after each. The ones you've made are in here too."
          note="Uses your own AI key">
          <Link href="/courses/video" className={CARD_ACTION}>Build from a video</Link>
        </ChoiceCard>
      </ul>
      <BeyondThePath />
    </div>
  );
}
