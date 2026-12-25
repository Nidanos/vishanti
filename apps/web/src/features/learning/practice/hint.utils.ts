import type { Exercise, Hint } from "@ai-tutor/types";

/** Split unlocked hints and exercise cues into concise numbered reflection steps. */
export function buildHintConsiderations(hints: Hint[], exercise: Exercise | null): string[] {
  const steps: string[] = [];

  for (const h of hints) {
    const lines = h.bodyMd.split(/\r?\n/).map((l) => l.replace(/^[-*\d.)\s]+/, "").trim()).filter(Boolean);
    for (const line of lines.slice(hints.length === 1 && h === hints[hints.length - 1] ? 1 : 0)) {
      if (!steps.includes(line)) steps.push(line);
    }
  }

  const fallbacks = [
    exercise?.skill.description ? `Focus on the core concept: ${exercise.skill.description}` : "Re-read the problem prompt and trace what inputs or outputs are expected.",
    exercise?.functionSignature ? `Make sure your logic works inside \`${exercise.functionSignature}\`.` : "Verify variable types, output formatting, and newline characters.",
    "Check your answer against the task once more before submitting.",
  ];

  for (const item of fallbacks) {
    if (steps.length >= 3) break;
    if (!steps.includes(item)) steps.push(item);
  }

  return steps.slice(0, 3);
}
