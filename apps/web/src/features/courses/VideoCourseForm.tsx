import { useState, type FormEvent } from "react";
import LanguageField, { useLearningLanguage } from "@/components/ui/LanguageField";
import AiKeyNeeded from "@/features/account/components/AiKeyNeeded";
import { useAiKey } from "@/features/account/useAiKey";
import { errorMessage } from "@/lib/api/client";
import { requestCourse } from "./api";

const MIN_TRANSCRIPT = 200; // the API's limits
const MAX_TRANSCRIPT = 120_000;
const field = "mt-1 w-full rounded-xl border border-indigo-400/20 bg-[#0c1428] px-3 py-2.5 text-sm text-white outline-none placeholder:text-indigo-300/60 focus:border-violet-400";

/** Paste a YouTube link; the learner's own AI writes the course. Only Gemini can watch the video itself. */
export default function VideoCourseForm({ onRequested }: { onRequested: () => void }) {
  const { aiKey, error: keyError } = useAiKey();
  const { language, setLanguage, remember } = useLearningLanguage();
  const [videoUrl, setVideoUrl] = useState("");
  const [transcript, setTranscript] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await requestCourse({ videoUrl: videoUrl.trim(), language: language.trim(), ...(transcript.trim() && { transcript: transcript.trim() }) });
      remember();
      setVideoUrl("");
      setTranscript("");
      onRequested();
    } catch (cause) {
      setError(errorMessage(cause, "Couldn't start your course. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  const needsTranscript = aiKey?.provider !== "gemini";
  return (
    <section className="rounded-2xl border border-blue-800/80 bg-gradient-to-br from-blue-950/90 to-indigo-950/80 p-5 sm:p-6">
      <h2 className="text-lg font-semibold">Turn a YouTube video into a course</h2>
      <p className="mt-1 text-sm text-indigo-200">Paste a link to a lecture or tutorial. Your own AI writes short modules with a quiz after each, in the language you choose, whatever language the video is in.</p>

      {aiKey?.status === "ok" && (
        <form onSubmit={submit} data-allow-paste className="mt-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_200px]">
            <label className="block text-sm font-medium">YouTube link
              <input required type="text" inputMode="url" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" className={field} />
            </label>
            <LanguageField value={language} onChange={setLanguage} />
          </div>
          <details open={needsTranscript} className="text-sm">
            <summary className="cursor-pointer text-indigo-200">{needsTranscript ? "Transcript" : "Add a transcript instead (optional)"}</summary>
            <label className="mt-2 block text-xs text-indigo-300">On YouTube, open the video&apos;s description, choose “Show transcript”, then copy it here. Your AI writes one module per part, about a minute each on a free key.
              <textarea aria-label="Transcript" required={needsTranscript} minLength={MIN_TRANSCRIPT} maxLength={MAX_TRANSCRIPT} value={transcript} onChange={(e) => setTranscript(e.target.value)} className={`${field} min-h-28`} />
            </label>
          </details>
          <button type="submit" disabled={busy || !videoUrl.trim()} className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3 text-sm font-semibold disabled:opacity-50">
            {busy ? "Starting…" : "Make my course"}
          </button>
        </form>
      )}
      {aiKey !== undefined && aiKey?.status !== "ok" && <AiKeyNeeded aiKey={aiKey} why="This runs on your own AI key. A free Google Gemini key can watch the video for you; with a free Groq key you paste the transcript." />}
      {(error || keyError) && <p role="alert" className="mt-3 text-sm text-rose-200">{error || keyError}</p>}
    </section>
  );
}
