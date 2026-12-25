"use client";

import { useAuth } from "@/features/auth/AuthProvider";
import AccountPage from "@/features/account/components/AccountPage";

export default function Page() {
  const { user, setAuthenticatedUser, logout } = useAuth();
  // PATCH /me returns the profile without placementCourse, so it is merged into the signed-in user.
  // After a deletion the API has ended the session: logging out here sends the page to /login.
  return <AccountPage user={user} onUserUpdated={(updated) => setAuthenticatedUser({ ...user!, ...updated })} onDeleted={() => void logout()} />;
}
