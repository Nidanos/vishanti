import { useEffect, useState } from "react";

/** Smoothly animates the practice loading screen before revealing the workspace. */
export function usePracticeIntro(isLoading: boolean, resetKey: string) {
  const [runId, setRunId] = useState(0);
  const [progress, setProgress] = useState(15);
  const [minElapsed, setMinElapsed] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setProgress(15);
    setMinElapsed(false);
    setDone(false);
    const minTimer = setTimeout(() => setMinElapsed(true), 1150);
    const tick = setInterval(() => {
      setProgress((prev) => (prev < 86 ? prev + 6 : prev));
    }, 90);
    return () => { clearTimeout(minTimer); clearInterval(tick); };
  }, [resetKey, runId]);

  useEffect(() => {
    if (isLoading || !minElapsed) return;
    setProgress(100);
    const finishTimer = setTimeout(() => setDone(true), 200);
    return () => clearTimeout(finishTimer);
  }, [isLoading, minElapsed]);

  return { progress, showLoader: !done, restart: () => setRunId((n) => n + 1) };
}
