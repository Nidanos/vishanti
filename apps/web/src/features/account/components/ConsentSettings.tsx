import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import type { Consent } from "@ai-tutor/types";
import { ApiError } from "@/lib/api/client";
import { getConsents, grantConsent, revokeConsent, type OptInKind } from "../api";

const choices: Array<{ kind: OptInKind; label: string; description: string }> = [
  { kind: "ai_training", label: "AI training", description: "Allow eligible learning data to be used to improve Vishanti models." },
  { kind: "research_study", label: "Research studies", description: "Allow eligible data to be used in research studies." },
];

export default function ConsentSettings({ enabled }: { enabled: boolean }) {
  const [consents, setConsents] = useState<Consent[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<OptInKind | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    getConsents().then((v) => { if (active) setConsents(v.consents); }).catch((e: unknown) => {
      if (active) setError(e instanceof ApiError ? e.body.message : "Couldn't load consent preferences.");
    });
    return () => { active = false; };
  }, [enabled]);

  async function toggle(kind: OptInKind, granted: boolean) {
    setBusy(kind); setError("");
    try {
      if (granted) await grantConsent(kind); else await revokeConsent(kind);
      setConsents((await getConsents()).consents);
    } catch (e) { setError(e instanceof ApiError ? e.body.message : "Couldn't update this preference."); }
    finally { setBusy(null); }
  }

  return (
    <section className="rounded-3xl border border-[#1e2958]/60 bg-[#0d1435]/70 p-6 sm:p-7 backdrop-blur-xl shadow-2xl">
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#6366f1]/40 bg-[#1a2054] text-[#93c5fd]"><ShieldCheck size={18} /></span>
        <div>
          <h2 className="text-lg font-bold text-white">Privacy and consent</h2>
          <p className="text-xs text-[#94a3b8]">Optional permissions are off unless you explicitly grant them.</p>
        </div>
      </div>
      {!enabled ? <p className="mt-4 text-sm text-amber-200">Sign in to manage privacy preferences.</p> : (
        <div className="mt-5 divide-y divide-[#1e2958]/60 border-t border-[#1e2958]/60">
          {choices.map((item) => {
            const granted = consents.some((c) => c.kind === item.kind);
            return (
              <div key={item.kind} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="max-w-2xl">
                  <h3 className="text-sm font-semibold text-white">{item.label}</h3>
                  <p className="mt-0.5 text-xs text-[#94a3b8]">{item.description}</p>
                  <p className="mt-1 text-xs font-medium text-[#818cf8]">{granted ? "Granted" : "Not granted"}</p>
                </div>
                <button type="button" disabled={busy !== null} onClick={() => void toggle(item.kind, !granted)} className="rounded-xl border border-[#2a3875]/80 bg-[#131b45] px-4 py-2 text-xs font-semibold text-[#e2e8f0] hover:border-[#818cf8] hover:text-white disabled:opacity-50 transition-colors">
                  {busy === item.kind ? "Updating…" : granted ? "Revoke" : "Grant"}
                </button>
              </div>
            );
          })}
        </div>
      )}
      {error && <p role="alert" className="mt-3 text-sm text-rose-200">{error}</p>}
    </section>
  );
}
