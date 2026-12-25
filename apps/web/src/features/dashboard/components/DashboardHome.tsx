import { CheckCircle2 } from "lucide-react";
import HeroCard from "./HeroCard";
import MotivationCard from "./MotivationCard";
import QuoteCard from "./QuoteCard";
import CurrentLearningStatus from "./CurrentLearningStatus";
import ProgressOverview from "./ProgressOverview";
import RecentActivity from "./RecentActivity";
import { useDashboardData } from "../useDashboardData";
import type { CourseSlug, Recommendation } from "@ai-tutor/types";

// Static encouragement copy only; learner scores and activity always come from the API.
const dailyQuote = "Consistency today creates opportunity tomorrow.";

function recommendationText({ exerciseId, reason, rung }: Recommendation) {
  if (exerciseId) return `Recommended level ${rung} of 5${reason === "review" ? " · Review due" : ""}.`;
  return reason === "review"
    ? "It's due for a review, but you've solved every exercise we have for it. It stays cleared; reread the lesson to refresh it."
    : "There's no new exercise for this skill yet. Read its lesson in the meantime.";
}

type Props = { courseSlug: CourseSlug; courseTitle: string; displayName: string; onStartLearning: (skillName?: string) => void; onOpenPractice: (exerciseId?: string) => void; onOpenProgress: () => void; onOpenActiveSession: () => void };

/** Dashboard composition: API state lives in a hook and cards remain reusable. */
export default function DashboardHome({ courseSlug, courseTitle, displayName, onStartLearning, onOpenPractice, onOpenProgress, onOpenActiveSession }: Props) {
  const data = useDashboardData(courseSlug);
  const recommendation = data.recommendation?.recommendation;
  const waitingFor = data.recommendation?.waitingFor ?? [];
  const nextTitle = recommendation?.skill.name ?? (waitingFor.length ? "Finish your prerequisites" : courseTitle);
  const nextDescription = data.recommendationError || (data.loading ? "Checking your next recommended learning step…" : recommendation ? recommendationText(recommendation) : waitingFor.length ? `Complete prerequisites: ${waitingFor.map((item) => item.skill.name).join(", ")}.` : "Open your learning path to strengthen your understanding.");

  return <main className="min-w-0 space-y-6 pb-6"><header className="px-1"><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Good to see you, {displayName} 👋</h1><p className="mt-1 text-indigo-200/80">Continue your {courseTitle} journey. Build strong fundamentals and master your skills.</p></header>
    <section className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,.82fr)]"><HeroCard nextStep={{ title: nextTitle, description: nextDescription, skillId: recommendation?.exerciseId ?? "", actionLabel: data.loading ? "Loading…" : recommendation?.exerciseId ? "Start practice" : recommendation ? "Open the lesson" : waitingFor.length ? `Go to ${waitingFor[0].skill.name}` : "Open learning path" }} busy={data.loading} onStart={() => recommendation?.exerciseId ? onOpenPractice(recommendation.exerciseId) : onStartLearning(recommendation?.skill.name ?? waitingFor[0]?.skill.name)}/><ProgressOverview loading={data.loading} error={data.progressError} summary={data.progress?.summary} onOpen={onOpenProgress} onRetry={() => void data.reload()}/></section>
    <section className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,.82fr)]"><CurrentLearningStatus session={data.session} loading={data.loading} error={data.sessionError} onOpenSession={onOpenActiveSession} onStartSession={onOpenActiveSession} onRetry={() => void data.reload()}/><QuoteCard quote={dailyQuote}/></section>
    <section className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,.82fr)]"><RecentActivity courseSlug={courseSlug} onViewAll={onOpenProgress}/><MotivationCard/></section>
    {data.recommendation && !recommendation && waitingFor.length === 0 && !data.recommendationError && <p className="flex items-center gap-2 text-sm text-emerald-200"><CheckCircle2 size={17}/> You've completed this course.</p>}
  </main>;
}
