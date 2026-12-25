import { api } from "@/lib/api/client";
import type { GuidedCourse, GuidedCourseInput, GuidedCourseSummary, GuidedProgress } from "@ai-tutor/types";

// Guided courses (ADR-0027): the curated ones and the learner's own video courses.
export const getCourses = () => api<{ courses: GuidedCourseSummary[] }>("/guided-courses");
export const getCourse = (id: string) => api<{ course: GuidedCourse }>(`/guided-courses/${encodeURIComponent(id)}`);
export const requestCourse = (input: GuidedCourseInput) => api<{ id: string }>("/guided-courses", { method: "POST", body: JSON.stringify(input) });
export const removeCourse = (id: string) => api<void>(`/guided-courses/${id}`, { method: "DELETE" });
export const finishModule = (id: string, module: number, answers: number[]) =>
  api<{ progress: GuidedProgress }>(`/guided-courses/${id}/modules/${module}`, { method: "PUT", body: JSON.stringify({ answers }) });
