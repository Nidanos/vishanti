import { useState } from "react";
import { Database, Download, Trash2 } from "lucide-react";
import { ApiError } from "@/lib/api/client";
import { downloadMyData, requestAccountDeletion } from "../api";

type Props = { enabled: boolean; onDeleted: () => void };

export default function AccountDataActions({ enabled, onDeleted }: Props) {
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");

  async function exportData() {
    setBusy(true); setNotice("");
    try { await downloadMyData(); setNotice("Your data export has started."); }
    catch (cause) { setNotice(cause instanceof ApiError ? cause.body.message : "Couldn't export your data."); }
    finally { setBusy(false); }
  }

  async function deleteAccount(event: React.FormEvent) {
    event.preventDefault();
    if (!window.confirm("Your account will be deleted after 7 days. Log in before then to cancel. Your name, email and code will be erased. Continue?")) return;
    setBusy(true); setNotice("");
    try {
      const { eraseAfter } = await requestAccountDeletion(password);
      setNotice(`Deletion scheduled for ${new Date(eraseAfter).toLocaleDateString()}. Logging in before then cancels it.`);
      setPassword(""); window.setTimeout(onDeleted, 1800);
    } catch (cause) { setNotice(cause instanceof ApiError ? cause.body.message : "Couldn't request account deletion."); }
    finally { setBusy(false); }
  }

  return (
    <section className="rounded-3xl border border-rose-500/25 bg-gradient-to-br from-[#14173c]/80 to-[#23102d]/60 p-6 sm:p-7 backdrop-blur-xl shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-rose-400/30 bg-rose-950/40 text-rose-300"><Database size={18} /></span>
          <div>
            <h2 className="text-lg font-bold text-white">Your data and account</h2>
            <p className="text-xs text-[#94a3b8]">Export a copy of your learning data or schedule account deletion.</p>
          </div>
        </div>
        <button type="button" disabled={!enabled || busy} onClick={() => void exportData()} className="inline-flex items-center gap-2 rounded-xl border border-[#2a3875]/80 bg-[#131b45] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#e2e8f0] hover:border-[#818cf8] hover:text-white disabled:opacity-50 transition-colors">
          <Download size={15} />Export my data
        </button>
      </div>

      <form onSubmit={deleteAccount} className="mt-5 border-t border-rose-300/10 pt-5">
        <h3 className="text-sm font-semibold text-rose-100">Request account deletion</h3>
        <p className="mt-0.5 text-xs text-rose-200/70">Enter your password to verify this request.</p>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required disabled={!enabled} placeholder="Account password" className="min-w-0 flex-1 rounded-xl border border-rose-300/20 bg-[#150d26]/90 px-3.5 py-2.5 text-sm text-white outline-none focus:border-rose-400/50" />
          <button disabled={!enabled || busy || !password} className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-400/35 bg-rose-950/40 px-4 py-2.5 text-xs sm:text-sm font-semibold text-rose-100 hover:bg-rose-900/50 disabled:opacity-50 transition-colors">
            <Trash2 size={15} />Request deletion
          </button>
        </div>
      </form>
      {notice && <p role="status" className="mt-3 text-sm text-indigo-100">{notice}</p>}
    </section>
  );
}
