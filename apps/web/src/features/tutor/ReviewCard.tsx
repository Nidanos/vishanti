import { useState } from "react";
import { useRouter } from "next/navigation";
import { errorMessage } from "@/lib/api/client";
import { startTutorReview } from "./api";

/** Ideas come back after 1, 3, 7, 21 and 60 days, sooner when they were shaky (ADR-0029). */
export default function ReviewCard({ count }: { count: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function start() {
    setBusy(true);
    setError("");
    try {
      router.push(`/tutor/${(await startTutorReview()).session.id}`);
    } catch (cause) {
      setError(errorMessage(cause, "Couldn't start the review. Please try again."));
      setBusy(false);
    }
  }

  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-300/30 bg-amber-300/10 p-5">
      <div className="min-w-0">
        <h2 className="text-lg font-semibold">Time to review</h2>
        <p className="mt-1 text-sm text-indigo-100">{count === 1 ? "One idea is" : `${count} ideas are`} about to fade. Three short problems bring {count === 1 ? "it" : "them"} back.</p>
        {error && <p role="alert" className="mt-2 text-sm text-rose-200">{error}</p>}
      </div>
      <button type="button" disabled={busy} onClick={() => void start()} className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3 text-sm font-semibold disabled:opacity-50">{busy ? "Preparing a problem…" : "Review now"}</button>
    </section>
  );
}
