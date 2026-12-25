import { describe, expect, it } from "vitest";
import type { TutorStep } from "../src/infrastructure/database/schema/index.js";
import { after, MAX_REPAIRS, type State } from "../src/modules/m15_tutor/services/tutor-flow.js";
import { codeProblem, topicKey } from "../src/modules/m15_tutor/services/tutor-prompt.js";

const step = (title: string, state: TutorStep["state"] = "todo"): TutorStep => ({ title, idea: `${title} because of the one before`, state });
const plan = [step("A"), step("B")];
const at = (s: Partial<State>): State => ({ phase: "probe", position: 0, tries: 0, plan, ...s });
const states = (s: State) => s.plan.map((p) => p.state);

describe("topicKey (ADR-0029)", () => {
  it("is the same for the same topic written another way, and only then", () => {
    for (const other of ["hash functions", "Hash Function.", " Hash  functions "]) expect(topicKey(other)).toBe(topicKey("Hash function"));
    expect(new Set(["C", "C++", "C#", "Classes in C++", "Binary to decimal", "Decimal to binary"].map(topicKey)).size).toBe(6);
  });
});

describe("codeProblem (ADR-0030)", () => {
  const block = (lines: number, lang = "cpp") => `Look:\n\`\`\`${lang}\n${"x = x + 1;\n".repeat(lines)}\`\`\`\n`;
  it("lets a few lines to read through, and stops long code and whole programs, fenced or not", () => {
    for (const fine of ["No code at all.", block(8), block(30, "mermaid")]) expect(codeProblem(fine)).toBeUndefined();
    for (const work of [block(9), block(5) + block(5), "int main() { return 0; }", "#include <iostream>", block(9).replace(/```\n$/, "")]) expect(codeProblem(work)).toContain("too much code");
    expect(codeProblem("int count = 0;\nwhile (count < 3) {\n  count++;\n}")).toContain("outside a code block");
    expect(codeProblem("1. `int i = 0;`\n2. `i++;`\nThen it stops.")).toBeUndefined();
  });
});

describe("the order of a tutor session (ADR-0028)", () => {
  it("asks three opening questions, then starts the first step, whatever the answers", () => {
    expect(after(at({ position: 1, plan: [] }), false, [])).toMatchObject({ phase: "probe", position: 2, step: null });
    expect(after(at({ position: 2, plan: [] }), true, [])).toMatchObject({ phase: "predict", position: 0, step: 0 });
  });

  it("always explains after a prediction, and only an understood check moves on", () => {
    expect(after(at({ phase: "predict" }), true, [])).toMatchObject({ phase: "check", position: 0, tries: 0 });
    const repaired = after(at({ phase: "check" }), false, []);
    expect(repaired).toMatchObject({ phase: "check", position: 0, tries: 1, step: 0 });
    expect(states(repaired)).toEqual(["todo", "todo"]);
    const moved = after(at({ phase: "check" }), true, []);
    expect(moved).toMatchObject({ phase: "predict", position: 1, step: 1 });
    expect(states(moved)).toEqual(["solid", "todo"]);
  });

  it("doesn't trap the learner on one step: after the last repair it is marked shaky and practised first", () => {
    const stuck = after(at({ phase: "check", position: 1, tries: MAX_REPAIRS, plan: [step("A", "solid"), step("B")] }), false, []);
    expect(stuck).toMatchObject({ phase: "practice", position: 0, step: 1 });
    expect(states(stuck)).toEqual(["solid", "shaky"]);
  });

  it("practises each step before repeating one, updates it by the result, and ends after three", () => {
    const p = [step("A", "solid"), step("B", "shaky")];
    const second = after(at({ phase: "practice", plan: p }), true, [1]);
    expect(second).toMatchObject({ phase: "practice", position: 1, step: 0 });
    expect(states(second)).toEqual(["solid", "solid"]);
    const third = after(at({ phase: "practice", position: 1, plan: second.plan }), false, [1, 0]);
    expect(third).toMatchObject({ position: 2, step: 0 }); // both practised: the weak one again
    expect(after(at({ phase: "practice", position: 2, plan: third.plan }), true, [1, 0, 0])).toMatchObject({ phase: "done", step: null });
  });
});
