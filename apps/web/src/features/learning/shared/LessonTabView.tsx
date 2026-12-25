import type { CourseSlug, ProgressResponse } from "@ai-tutor/types";
import type { ActiveExercise, LearningTab } from "../hooks/useCourseLearning";
import SkillTutor from "@/features/tutor/SkillTutor";
import LessonTabs from "./LessonTabs";
import LessonContent from "./LessonContent";
import ResourcesTab from "./ResourcesTab";
import CoursePracticeView from "../practice/CoursePracticeView";
import PracticeProblemList from "../practice/PracticeProblemList";

type SkillItem = ProgressResponse["skills"][number];
type Props = {
  tab: LearningTab;
  onChangeTab: (tab: LearningTab) => void;
  selectedSkill?: SkillItem;
  selectedSubtopic: string;
  topicName: string;
  courseTitle: string;
  error: string | null;
  loading: boolean;
  onRetry: () => void;
  resources: Array<{ title: string; description: string; url: string }>;
  courseSlug: CourseSlug;
  activeExercise: ActiveExercise | null;
  onSelectExercise: (ex: ActiveExercise) => void;
  onExitExercise: () => void;
};

/** Container hosting lesson markdown, resources, and practice problem path + workspace. */
export default function LessonTabView(props: Props) {
  const { tab, onChangeTab, selectedSkill, selectedSubtopic, topicName, courseTitle, error, loading, onRetry, resources, courseSlug, activeExercise, onSelectExercise, onExitExercise } = props;

  if (tab === "practice" && activeExercise) {
    return (
      <CoursePracticeView
        courseSlug={courseSlug} courseTitle={courseTitle} topicName={topicName}
        subtopicName={selectedSubtopic} initialExerciseId={activeExercise.id}
        replay={activeExercise.replay} onExit={onExitExercise}
      />
    );
  }

  return (
    <>
      <LessonTabs activeTab={tab} onChange={onChangeTab} />
      {tab === "lesson" && selectedSkill && (
        <SkillTutor skillId={selectedSkill.skill.id} skillName={selectedSkill.skill.name} onPractice={() => onChangeTab("practice")} />
      )}
      {tab === "lesson" && (
        <LessonContent
          skill={selectedSkill} skillName={selectedSubtopic} error={error ?? ""}
          loading={loading} onRetry={onRetry} onPractice={() => onChangeTab("practice")}
        />
      )}
      {tab === "resources" && (
        <ResourcesTab selectedSubtopic={selectedSubtopic} resources={resources} onContinue={() => onChangeTab("practice")} />
      )}
      {tab === "practice" && (
        <PracticeProblemList
          courseSlug={courseSlug} skillKey={selectedSkill?.skill.slug ?? selectedSubtopic}
          subtopicName={selectedSubtopic}
          onSelectProblem={(item) => onSelectExercise({ id: item.id, replay: item.status === "completed" })}
        />
      )}
    </>
  );
}
