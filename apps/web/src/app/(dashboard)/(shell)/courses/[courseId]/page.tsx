import CoursePlayer from "@/features/courses/CoursePlayer";

type Props = { params: Promise<{ courseId: string }> };

export default async function Page({ params }: Props) {
  const { courseId } = await params;
  return <CoursePlayer courseId={courseId} />;
}
