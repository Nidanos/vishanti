import TutorHome from "@/features/tutor/TutorHome";

// ?goal= fills in the goal: a course module and a finished session link here with what to learn next.
export default async function Page({ searchParams }: { searchParams: Promise<{ goal?: string | string[] }> }) {
  const { goal } = await searchParams;
  return <TutorHome initialGoal={typeof goal === "string" ? goal.slice(0, 300) : ""} />;
}
