import type { TutorStep } from "../../../infrastructure/database/schema/index.js";

// The order of a session (ADR-0028). The server decides what comes next; the AI only judges the answer and writes
// the words. Pure: no LLM, no database.
export const PROBES = 3;
export const MAX_REPAIRS = 2; // other explanations of one step before moving on
export const PRACTICES = 3;

export type Phase = "probe" | "predict" | "check" | "practice" | "done";
export type State = { phase: Phase; position: number; tries: number; plan: TutorStep[] };
// step: the plan's step the next turn is about; null for the opening questions and the end.
export type Next = State & { step: number | null };

// Weak steps first, then steps not practised yet, in the plan's order.
function stepToPractise(plan: TutorStep[], practised: number[]) {
  const open = plan.map((_, i) => i).filter((i) => !practised.includes(i));
  const choices = open.length ? open : plan.map((_, i) => i);
  return choices.find((i) => plan[i].state === "shaky") ?? choices[0];
}

const marked = (plan: TutorStep[], step: number, state: TutorStep["state"]) => plan.map((s, i) => (i === step ? { ...s, state } : s));

// What follows the answer to the current turn. practised: the steps this session's practice problems were about,
// the one just answered last.
export function after({ phase, position, tries, plan }: State, understood: boolean, practised: number[]): Next {
  const predict = (step: number, p: TutorStep[]): Next => ({ phase: "predict", position: step, tries: 0, plan: p, step });
  const practise = (n: number, p: TutorStep[]): Next => ({ phase: "practice", position: n, tries: 0, plan: p, step: stepToPractise(p, practised) });
  switch (phase) {
    case "probe":
      return position + 1 < PROBES ? { phase, position: position + 1, tries: 0, plan, step: null } : predict(0, plan);
    case "predict": // a wrong prediction is fine: the explanation comes next either way
      return { phase: "check", position, tries: 0, plan, step: position };
    case "check": {
      if (!understood && tries < MAX_REPAIRS) return { phase, position, tries: tries + 1, plan, step: position };
      const p = marked(plan, position, understood ? "solid" : "shaky");
      return position + 1 < plan.length ? predict(position + 1, p) : practise(0, p);
    }
    case "practice": {
      const p = marked(plan, practised.at(-1)!, understood ? "solid" : "shaky");
      return position + 1 < PRACTICES ? practise(position + 1, p) : { phase: "done", position: 0, tries: 0, plan: p, step: null };
    }
    case "done":
      throw new Error("A finished session has no next turn");
  }
}
