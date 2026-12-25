// The tutor (ADR-0028): any goal, taught one step at a time by the learner's own AI. 404 TUTOR_CLOSED while
// AuthUser.tutorOpen is false. Every write may answer 422 AI_KEY_NEEDED or 502 TUTOR_UNAVAILABLE (nothing is saved:
// send it again). language: any language by name, "English" when left out (ADR-0029).
export type TutorPhase = "probe" | "predict" | "check" | "practice" | "done";
export type TutorConfidence = "guess" | "unsure" | "sure";
export type TutorStep = { title: string; idea: string; state: "todo" | "solid" | "shaky" };
export type TutorTurn = {
  seq: number;
  phase: TutorPhase;
  step: number | null; // the plan's step it is about
  feedback: string; // on the answer before
  bodyMd: string;
  question: string; // empty on the last turn of a finished session
  options: string[]; // empty: answer in your own words
  answer: string | null; // null: waiting for the learner
  confidence: TutorConfidence | null;
  thinking: string | null;
};

// GET /tutor/sessions → TutorOverview, newest first. ideas: every step finished in any session, once, as seen last.
// toReview: how many the next review would practise; 0: nothing is due yet.
export type TutorIdea = TutorStep & { dueAt: string };
export type TutorSessionSummary = { id: string; goal: string; language: string; phase: TutorPhase; createdAt: string };
export type TutorOverview = { sessions: TutorSessionSummary[]; ideas: TutorIdea[]; toReview: number };

// POST /tutor/sessions { goal, language? } → 201 { session }; POST /tutor/reviews → 201 { session }, 409 NOTHING_TO_REVIEW; GET /tutor/sessions/:id → { session }; DELETE → 204.
// nextGoals: what to learn next, once the session is done.
export type TutorSession = { id: string; goal: string; skillId: string | null; language: string; phase: TutorPhase; position: number; plan: TutorStep[]; turns: TutorTurn[]; nextGoals: string[] };

// On the learning path (ADR-0030): GET /tutor/skills/:skillId → { session: TutorSession | null }, the latest one;
// POST /tutor/skills/:skillId { language? } → { session }, that one if unfinished, else a new one from the skill's lesson.

// POST /tutor/sessions/:id/answers → { session }. 409 TURN_ALREADY_ANSWERED when turn isn't the last one's seq.
export type TutorAnswer = { turn: number; answer: string; confidence: TutorConfidence; thinking?: string };
