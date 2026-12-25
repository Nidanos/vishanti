import { useEffect, useState, type FormEvent } from "react";
import { KeyRound } from "lucide-react";
import type { AiKey, AiProvider } from "@ai-tutor/types";
import { ApiError } from "@/lib/api/client";
import { getAiKey, removeAiKey, saveAiKey } from "../api";

const providers: Array<{ id: AiProvider; label: string; keysUrl: string }> = [
  { id: "groq", label: "Groq", keysUrl: "https://console.groq.com/keys" },
  { id: "gemini", label: "Google Gemini", keysUrl: "https://aistudio.google.com/apikey" },
  { id: "openai", label: "OpenAI", keysUrl: "https://platform.openai.com/api-keys" },
  { id: "openrouter", label: "OpenRouter", keysUrl: "https://openrouter.ai/keys" },
];
const labelOf = (id: AiProvider) => providers.find((p) => p.id === id)?.label ?? id;
const field = "w-full rounded-xl border border-[#2a3875]/80 bg-[#0c1334]/80 px-3 py-2 text-sm text-white placeholder:text-[#64748b] focus:border-[#818cf8] focus:outline-none";

/** The learner's own AI key, which powers live hints and lesson notes (ADR-0025). Adults only. */
export default function AiKeySettings() {
  const [aiKey, setAiKey] = useState<AiKey | null>(null);
  const [provider, setProvider] = useState<AiProvider>("groq");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getAiKey().then((v) => { if (active) setAiKey(v.aiKey); }).catch((e: unknown) => {
      if (active) setError(e instanceof ApiError ? e.body.message : "Couldn't load your AI key.");
    });
    return () => { active = false; };
  }, []);

  async function run(action: () => Promise<void>) {
    setBusy(true); setError("");
    try { await action(); } catch (e) { setError(e instanceof ApiError ? e.body.message : "Something went wrong. Please try again."); }
    finally { setBusy(false); }
  }

  const save = (e: FormEvent) => {
    e.preventDefault();
    void run(async () => {
      setAiKey((await saveAiKey({ provider, apiKey: apiKey.trim(), ...(model.trim() && { model: model.trim() }) })).aiKey);
      setApiKey(""); setModel("");
    });
  };
  const remove = () => void run(async () => { await removeAiKey(); setAiKey(null); });
  const chosen = providers.find((p) => p.id === provider)!;

  return (
    <section className="rounded-3xl border border-[#1e2958]/60 bg-[#0d1435]/70 p-6 sm:p-7 backdrop-blur-xl shadow-2xl">
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#6366f1]/40 bg-[#1a2054] text-[#93c5fd]"><KeyRound size={18} /></span>
        <div>
          <h2 className="text-lg font-bold text-white">Your AI key</h2>
          <p className="text-xs text-[#94a3b8]">Hints about your own code, lesson notes and video courses run on your AI provider account. Groq and Google Gemini have free keys. Without a key you get the stored hints.</p>
        </div>
      </div>

      {aiKey && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#1e2958]/60 pt-4">
          <div>
            <h3 className="text-sm font-semibold text-white">{labelOf(aiKey.provider)} · {aiKey.model}</h3>
            <p className="mt-0.5 text-xs text-[#94a3b8]">Key ending in <span className="font-mono text-[#cbd5e1]">{aiKey.last4}</span></p>
            <p className={`mt-1 text-xs font-medium ${aiKey.status === "ok" ? "text-[#818cf8]" : "text-amber-200"}`}>
              {aiKey.status === "ok" ? "Working" : "Your provider refused this key. Add it again or use another one."}
            </p>
            {aiKey.status === "ok" && aiKey.lastError && <p className="mt-1 text-xs text-amber-200">Last problem: {aiKey.lastError}</p>}
          </div>
          <button type="button" disabled={busy} onClick={remove} className="rounded-xl border border-[#2a3875]/80 bg-[#131b45] px-4 py-2 text-xs font-semibold text-[#e2e8f0] hover:border-rose-400 hover:text-white disabled:opacity-50 transition-colors">
            {busy ? "Removing…" : "Remove key"}
          </button>
        </div>
      )}

      <form onSubmit={save} className="mt-5 grid gap-3 border-t border-[#1e2958]/60 pt-4 sm:grid-cols-2">
        <label className="text-xs text-[#94a3b8]">Provider
          <select value={provider} onChange={(e) => setProvider(e.target.value as AiProvider)} className={`${field} mt-1`}>
            {providers.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </label>
        <label className="text-xs text-[#94a3b8]">Model (optional)
          <input value={model} onChange={(e) => setModel(e.target.value)} placeholder="Leave empty for a small, cheap default" className={`${field} mt-1`} />
        </label>
        <label className="text-xs text-[#94a3b8] sm:col-span-2">API key
          <input type="password" required minLength={8} autoComplete="off" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="Paste your key" className={`${field} mt-1 font-mono`} />
        </label>
        <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
          <p className="text-xs text-[#94a3b8]">
            Get one at <a href={chosen.keysUrl} target="_blank" rel="noreferrer" className="text-[#818cf8] underline">{chosen.keysUrl.replace("https://", "")}</a>. We check it with one small call, store it encrypted and show only its last 4 characters.
          </p>
          <button type="submit" disabled={busy || apiKey.trim().length < 8} className="rounded-xl bg-gradient-to-r from-[#3b82f6] via-[#6366f1] to-[#9333ea] px-5 py-2 text-xs font-semibold text-white disabled:opacity-50">
            {busy ? "Checking…" : aiKey ? "Replace key" : "Save key"}
          </button>
        </div>
      </form>
      {error && <p role="alert" className="mt-3 text-sm text-rose-200">{error}</p>}
    </section>
  );
}
