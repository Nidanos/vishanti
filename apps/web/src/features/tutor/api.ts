import { api } from "@/lib/api/client";
import type { TutorAnswer, TutorOverview, TutorSession } from "@ai-tutor/types";

// The tutor (ADR-0028). Starting and answering wait for the learner's AI, which can take up to a minute.
type One = { session: TutorSession };
export const getTutorOverview = () => api<TutorOverview>("/tutor/sessions");
export const getTutorSession = (id: string) => api<One>(`/tutor/sessions/${encodeURIComponent(id)}`);
export const startTutorSession = (goal: string, language: string) => api<One>("/tutor/sessions", { method: "POST", body: JSON.stringify({ goal, language }) });
export const getSkillTutor = (skillId: string) => api<{ session: TutorSession | null }>(`/tutor/skills/${encodeURIComponent(skillId)}`);
export const startSkillTutor = (skillId: string, language: string) => api<One>(`/tutor/skills/${encodeURIComponent(skillId)}`, { method: "POST", body: JSON.stringify({ language }) });
export const startTutorReview = () => api<One>("/tutor/reviews", { method: "POST" });
export const answerTutor = (id: string, answer: TutorAnswer) => api<One>(`/tutor/sessions/${id}/answers`, { method: "POST", body: JSON.stringify(answer) });
export const removeTutorSession = (id: string) => api<void>(`/tutor/sessions/${id}`, { method: "DELETE" });
