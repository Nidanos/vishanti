import { CheckCircle2, Circle, CircleDashed } from "lucide-react";
import type { TutorStep } from "@ai-tutor/types";

export default function StepMark({ state }: { state: TutorStep["state"] }) {
  if (state === "solid") return <CheckCircle2 size={16} aria-label="Understood" className="mt-1 shrink-0 text-emerald-300" />;
  if (state === "shaky") return <CircleDashed size={16} aria-label="Needs more practice" className="mt-1 shrink-0 text-amber-200" />;
  return <Circle size={16} aria-label="Not yet" className="mt-1 shrink-0 text-indigo-400" />;
}
