import type { ProgressResponse } from "@ai-tutor/types";
import type { CourseTopicGroup } from "@/lib/courses";
import type { NextUpItem, SkillMapNode, SkillMapProgressStats } from "./types";

/** Skill map nodes, progress and next step. What is open, locked or cleared always comes from the API. */
export function skillMapData(topics: CourseTopicGroup[], progress: ProgressResponse) {
  const statusOf = new Map(progress.skills.map((s) => [s.skill.name, s.status]));
  const names = topics.flatMap((topic) => topic.subtopics);
  const firstWith = (status: string) => names.find((name) => statusOf.get(name) === status);
  const isCleared = (name: string) => statusOf.get(name) === "cleared" || statusOf.get(name) === "review_due";
  const isLocked = (name: string) => (statusOf.get(name) ?? "locked") === "locked";
  const current = firstWith("in_progress") ?? firstWith("ready");

  const nodes = topics.map((topic, index): SkillMapNode => ({
    id: `topic-${index}`,
    number: index + 1,
    title: topic.name,
    description: topic.subtopics.slice(0, 3).join(", ") || topic.description,
    status: current && topic.subtopics.includes(current) ? "current" : topic.subtopics.every(isCleared) ? "completed" : topic.subtopics.every(isLocked) ? "locked" : "open",
    subtopics: topic.subtopics.map((name) => ({ name, status: name === current ? "current" : isCleared(name) ? "completed" : isLocked(name) ? "locked" : "open" })),
  }));

  const completedTopics = nodes.filter((n) => n.status === "completed").length;
  const cleared = names.filter(isCleared).length;
  const stats: SkillMapProgressStats = { completedTopics, totalTopics: topics.length, percentage: Math.floor((cleared / names.length) * 100) };
  return { nodes, stats, nextUp: nextUp(progress, current, firstWith("review_due")) };
}

function nextUp({ skills, waitingFor }: ProgressResponse, current?: string, review?: string): NextUpItem {
  const describe = (name: string) => skills.find((s) => s.skill.name === name)?.skill.description ?? "Read the lesson, then practise it.";
  if (current) return { title: current, description: describe(current), subtopicName: current, actionLabel: "Continue Learning" };
  if (waitingFor.length) {
    const names = waitingFor.map((w) => w.skill.name);
    return { title: "Finish your prerequisites", description: `This course opens after: ${names.join(", ")}.`, subtopicName: names[0], actionLabel: `Go to ${names[0]}` };
  }
  if (review) return { title: review, description: "You cleared this a while ago. It's due for a review.", subtopicName: review, actionLabel: "Review it" };
  return { title: "Course complete", description: "You've cleared every skill in this course." };
}
