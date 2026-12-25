import { useMemo, useState } from "react";
import { BarChart2, Mail, Save, Target } from "lucide-react";
import type { AuthUser } from "@ai-tutor/types";
import { ApiError } from "@/lib/api/client";
import { updateProfile } from "../api";

type Props = { user: AuthUser | null; courseTitle: string; levelLabel: string; onUpdated: (user: AuthUser) => void };

/** Left-column Profile Information card matching Image 2 while preserving editable fields. */
export default function ProfileSettings({ user, courseTitle, levelLabel, onUpdated }: Props) {
  const [name, setName] = useState(user?.displayName ?? "");
  const [timezone, setTimezone] = useState(user?.timezone ?? "Asia/Kolkata");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const zones = useMemo(() => getTimezones(timezone), [timezone]);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!user || !name.trim()) return;
    setBusy(true); setMessage("");
    try {
      const result = await updateProfile({ displayName: name.trim(), timezone });
      onUpdated(result.user); setMessage("Profile updated.");
    } catch (cause) {
      setMessage(cause instanceof ApiError ? cause.body.message : "Couldn't update your profile.");
    } finally { setBusy(false); }
  }

  return (
    <section className="flex h-full flex-col rounded-3xl border border-[#1e2958]/60 bg-[#0d1435]/70 p-6 sm:p-7 backdrop-blur-xl shadow-2xl">
      <h2 className="text-lg font-bold text-white">Profile Information</h2>
      <p className="mt-0.5 text-xs text-[#94a3b8]">Your account details and learning preferences.</p>

      {!user ? <p className="mt-4 text-sm text-amber-200">Sign in through the main Vishanti app to view or edit account details.</p> : (
        <>
          <div className="mt-5 flex items-center gap-4">
            <span className="grid size-16 sm:size-20 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#6366f1] text-2xl sm:text-3xl font-bold text-white shadow-[0_0_24px_rgba(139,92,246,0.45)]">{user.displayName.charAt(0).toUpperCase() || "A"}</span>
            <div className="min-w-0"><h3 className="truncate text-lg sm:text-xl font-bold text-white">{user.displayName}</h3><p className="text-xs text-[#94a3b8]">Learner</p></div>
          </div>

          <div className="mt-5 divide-y divide-[#1e2958]/60 border-y border-[#1e2958]/60">
            {[{ icon: Mail, label: "Email", value: user.email }, { icon: Target, label: "Learning Goal", value: courseTitle }, { icon: BarChart2, label: "Level", value: levelLabel }].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3.5 py-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-[#2a3875]/60 bg-[#151e4b] text-[#93c5fd]"><Icon size={16} /></span>
                <div className="min-w-0"><p className="text-[11px] text-[#94a3b8]">{label}</p><p className="truncate text-sm font-medium text-white">{value}</p></div>
              </div>
            ))}
          </div>

          <form onSubmit={save} className="mt-5 grid gap-3.5 sm:grid-cols-2">
            <label className="text-xs text-[#94a3b8]">Display name<input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required className="mt-1.5 w-full rounded-xl border border-[#2a3875]/70 bg-[#080e28] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#818cf8]" /></label>
            <label className="text-xs text-[#94a3b8]">Timezone<select value={timezone} onChange={(e) => setTimezone(e.target.value)} required className="mt-1.5 w-full rounded-xl border border-[#2a3875]/70 bg-[#080e28] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#818cf8]">{zones.map((z) => <option key={z} value={z}>{z}</option>)}</select></label>
            <div className="flex flex-wrap items-center gap-3 sm:col-span-2 pt-1">
              <button disabled={busy || !name.trim()} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563eb] via-[#6366f1] to-[#9333ea] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md hover:opacity-95 disabled:opacity-50"><Save size={15} />{busy ? "Saving…" : "Save profile"}</button>
              {message && <p role="status" className="text-xs sm:text-sm text-[#c7d2fe]">{message}</p>}
            </div>
          </form>
        </>
      )}
    </section>
  );
}

function getTimezones(current: string): string[] {
  const list = typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : ["Asia/Kolkata", "UTC"];
  return [...new Set([current, Intl.DateTimeFormat().resolvedOptions().timeZone, ...list])].filter(Boolean).sort((a, b) => a.localeCompare(b));
}
