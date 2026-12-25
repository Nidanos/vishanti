import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/features/auth/AuthProvider";
import { getTutorOverview } from "./api";
import ReviewCard from "./ReviewCard";

/** On the Courses page: ideas due for review, and the way to a topic outside the courses (ADR-0030). */
export default function BeyondThePath() {
  const { user } = useAuth();
  const [toReview, setToReview] = useState(0);

  useEffect(() => {
    if (!user?.tutorOpen) return;
    let active = true;
    // Optional here: without it the page is only missing its reminder.
    getTutorOverview().then((v) => { if (active) setToReview(v.toReview); }).catch(() => undefined);
    return () => { active = false; };
  }, [user?.tutorOpen]);

  if (!user?.tutorOpen) return null;
  return (
    <>
      {toReview > 0 && <ReviewCard count={toReview} />}
      <p className="text-sm text-indigo-200">Want to learn something these courses don&apos;t cover? <Link href="/tutor" className="font-semibold text-violet-300 underline">Ask your tutor about any topic</Link></p>
    </>
  );
}
