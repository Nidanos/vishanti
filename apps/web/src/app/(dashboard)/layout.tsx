import type { ReactNode } from "react";

import RequireLogin from "@/features/auth/RequireLogin";
import HandsOn from "@/features/shell/HandsOn";

export default function LearnerLayout({ children }: { children: ReactNode }) {
  return <RequireLogin><HandsOn>{children}</HandsOn></RequireLogin>;
}
