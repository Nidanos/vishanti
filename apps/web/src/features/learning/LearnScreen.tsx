"use client";

import { useRouter } from "next/navigation";
import { useActiveCourse } from "@/features/shell/useActiveCourse";
import { courseOfSkill } from "@/lib/courses";
import CourseLearningModule from "./CourseLearningModule";

// A new search result remounts the module, so it opens the lesson that was searched for. The lesson can
// be from the other course: a DSA learner is sent to the C++ skills they still need.
export default function LearnScreen({ skill }: { skill?: string }) {
  const router = useRouter();
  const active = useActiveCourse();
  const course = (skill && courseOfSkill(skill)) || active;
  return <CourseLearningModule key={`${course.slug}:${skill ?? ""}`} courseSlug={course.slug} initialSubtopic={skill} onBack={() => router.push("/dashboard")} />;
}
