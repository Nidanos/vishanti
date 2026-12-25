// "Tell us how it went", for the pilot's last two days (DOCS/phase-3/pilot-survey.md). It shows only while
// NEXT_PUBLIC_SURVEY_URL is set on Vercel. Next reads it at build time, so turning it on or off takes a redeploy.
const SURVEY_URL = process.env.NEXT_PUBLIC_SURVEY_URL;

export default function SurveyBanner() {
  if (!SURVEY_URL) return null;
  return (
    <aside className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-400/30 bg-violet-500/15 px-4 py-3 text-sm text-violet-100">
      <p><span className="font-semibold text-white">Tell us how it went.</span> A 5-minute survey, anonymous: no name or email.</p>
      <a href={SURVEY_URL} target="_blank" rel="noopener noreferrer"
        className="rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2 font-semibold text-white transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-violet-300">
        Take the survey
      </a>
    </aside>
  );
}
