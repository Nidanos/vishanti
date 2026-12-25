"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "./AuthProvider";
import { storeValue } from "./utils/formStorage";

// Learner screens render only for a signed-in user; anyone else is sent to the login page, and comes back
// here after logging in (unless they chose to log out).
export default function RequireLogin({ children }: { children: ReactNode }) {
  const { user, ended, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading || user) return;
    if (ended !== "logged-out") storeValue("return-to", window.location.pathname + window.location.search);
    if (ended === "expired") storeValue("expired", "yes");
    router.replace("/login");
  }, [isLoading, user, ended, router]);

  if (user) return children;
  return (
    <main className="flex min-h-screen items-center justify-center bg-page px-6 text-indigo-100">
      {isLoading ? "Checking your session..." : "Redirecting to sign in..."}
    </main>
  );
}
