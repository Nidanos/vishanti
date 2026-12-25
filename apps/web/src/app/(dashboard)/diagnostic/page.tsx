import { COURSES } from "@/lib/courses";
import DiagnosticContainer from "@/features/diagnostic/components/DiagnosticContainer";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

// ?course=<slug> (from Account) starts with that course chosen.
export default async function DiagnosticPage({ searchParams }: Props) {
  const { course } = await searchParams;
  return <DiagnosticContainer initialCourse={COURSES.find(({ slug }) => slug === course)?.slug} />;
}
