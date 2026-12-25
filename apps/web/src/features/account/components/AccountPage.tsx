import { useEffect, useState } from "react";
import type { AuthUser } from "@ai-tutor/types";
import { useActiveCourse } from "@/features/shell/useActiveCourse";
import { getProgress } from "@/lib/api/learning";
import AccountHeader from "./AccountHeader";
import ProfileSettings from "./ProfileSettings";
import AccountGoalCards, { type LevelInfo } from "./AccountGoalCards";
import SmallStepsBanner from "./SmallStepsBanner";
import AiKeySettings from "./AiKeySettings";
import ConsentSettings from "./ConsentSettings";
import AccountDataActions from "./AccountDataActions";

type Props = { user: AuthUser | null; onUserUpdated: (user: AuthUser) => void; onDeleted: () => void };

/** Account view combining Image 2 layout with profile, privacy, and data options. */
export default function AccountPage({ user, onUserUpdated, onDeleted }: Props) {
  const course = useActiveCourse();
  const [level, setLevel] = useState<LevelInfo>({ label: "Beginner", description: "You are building your core programming foundations step by step." });

  useEffect(() => {
    if (!user) return;
    let active = true;
    getProgress(course.slug).then((res) => {
      if (!active || !res.summary.total) return;
      const ratio = res.summary.cleared / res.summary.total;
      if (ratio >= 0.7) setLevel({ label: "Advanced", description: "You have strong command of core topics and are mastering advanced concepts." });
      else if (ratio >= 0.25 || res.summary.in_progress > 0) setLevel({ label: "Intermediate", description: "You have a good understanding of the basics and are building practical skills." });
    }).catch(() => undefined);
    return () => { active = false; };
  }, [course.slug, user]);

  const isAdult = Boolean(user?.dateOfBirth && isAtLeastEighteen(user.dateOfBirth));

  return (
    <main data-allow-paste className="mx-auto min-w-0 max-w-[1400px] space-y-6 pb-8 text-white">
      <AccountHeader />
      <div className="grid items-stretch gap-6 lg:grid-cols-[1.25fr_1fr]">
        <ProfileSettings key={`profile:${user?.id ?? "signed-out"}`} user={user} courseTitle={course.title} levelLabel={level.label} onUpdated={onUserUpdated} />
        <AccountGoalCards course={course} level={level} />
      </div>
      <SmallStepsBanner />
      {user && isAdult && <AiKeySettings key={`ai-key:${user.id}`} />}
      {user && isAdult && <ConsentSettings key={`consent:${user.id}`} enabled />}
      <AccountDataActions enabled={Boolean(user)} onDeleted={onDeleted} />
    </main>
  );
}

/** The pilot consent controls are restricted to adult accounts by the API contract. */
function isAtLeastEighteen(value: string): boolean {
  const birth = new Date(`${value}T00:00:00`);
  const today = new Date();
  const cutoff = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
  return Number.isFinite(birth.getTime()) && birth <= cutoff;
}
