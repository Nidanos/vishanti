// Guided courses (ADR-0027): a video turned into modules to read, each with a quiz, private to the learner. They never change mastery scores.
export type GuidedQuizQuestion = { question: string; options: string[]; answer: number; explanation: string };
export type GuidedModule = { title: string; bodyMd: string; startSeconds: number | null; quiz: GuidedQuizQuestion[] };
export type GuidedProgress = { module: number; correct: number; total: number };

// GET /guided-courses → { courses: GuidedCourseSummary[] }, newest first.
export type GuidedCourseSummary = {
  id: string;
  title: string;
  summary: string;
  sourceUrl: string;
  status: "drafting" | "ready" | "failed";
  failReason: string | null;
  language: string;
  moduleCount: number;
  doneCount: number;
};

// GET /guided-courses/:id → { course: GuidedCourse }
export type GuidedCourse = Omit<GuidedCourseSummary, "moduleCount" | "doneCount"> & { modules: GuidedModule[]; progress: GuidedProgress[] };

// POST /guided-courses → 202 { id }, then poll the course until its status isn't "drafting". Ready at once when the same link
// was already turned into a course in this language (ADR-0029). moduleCount grows while a transcript is worked through.
// 422 AI_KEY_NEEDED without a working key; 422 TRANSCRIPT_NEEDED when the key isn't Gemini's and there's no transcript.
// PUT /guided-courses/:id/modules/:module with { answers } → { progress: GuidedProgress }; DELETE /guided-courses/:id → 204.
export type GuidedCourseInput = { videoUrl: string; transcript?: string; language?: string };
