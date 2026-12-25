// Shared types for the reusable Skill Map component layout.
// Designed to be domain-agnostic: works for C++, DSA, JS, Python, etc.

// current: where to go next; open: unlocked too, but not the next step
export type SkillMapStatus = "completed" | "current" | "open" | "locked";
export type SkillMapSubtopic = { name: string; status: SkillMapStatus };

export type SkillMapNode = {
  id: string;
  number: number;
  title: string;
  description: string;
  status: SkillMapStatus;
  subtopics: SkillMapSubtopic[];
};

export type SkillMapTab = "skill-map" | "resources" | "projects" | "notes";

export type SkillMapProgressStats = {
  completedTopics: number;
  totalTopics: number;
  percentage: number;
};

export type NextUpItem = {
  title: string;
  description: string;
  subtopicName?: string; // the lesson its button opens; without one there is no button
  actionLabel?: string;
};
