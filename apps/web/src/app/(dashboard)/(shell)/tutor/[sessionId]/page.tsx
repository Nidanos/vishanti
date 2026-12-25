import TutorSessionPage from "@/features/tutor/TutorSessionPage";

type Props = { params: Promise<{ sessionId: string }> };

export default async function Page({ params }: Props) {
  const { sessionId } = await params;
  return <TutorSessionPage sessionId={sessionId} />;
}
