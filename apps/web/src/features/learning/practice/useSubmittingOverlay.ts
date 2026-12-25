import { useEffect, useState } from "react";

/** Controls smooth step progression and minimum visibility for the Submitting popup. */
export function useSubmittingOverlay(isSubmitting: boolean) {
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [minElapsed, setMinElapsed] = useState(false);

  useEffect(() => {
    if (!isSubmitting || visible) return;
    setVisible(true);
    setStep(0);
    setMinElapsed(false);
  }, [isSubmitting, visible]);

  useEffect(() => {
    if (!visible) return;
    const t1 = setTimeout(() => setStep((s) => (s < 1 ? 1 : s)), 350);
    const t2 = setTimeout(() => setStep((s) => (s < 2 ? 2 : s)), 700);
    const tMin = setTimeout(() => setMinElapsed(true), 1050);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(tMin); };
  }, [visible]);

  useEffect(() => {
    if (!visible || isSubmitting || !minElapsed) return;
    setStep(3);
    const tDone = setTimeout(() => setVisible(false), 180);
    return () => clearTimeout(tDone);
  }, [visible, isSubmitting, minElapsed]);

  return { visible, step };
}
