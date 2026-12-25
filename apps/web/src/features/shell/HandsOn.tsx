"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const EDITABLE = "textarea, input, .monaco-editor";
const NOTICE_MS = 4_000;
const sameText = (a: string, b: string) => a.replace(/\r\n/g, "\n") === b.replace(/\r\n/g, "\n");
const inside = (event: Event, selector: string) => event.target instanceof Element && event.target.closest(selector) !== null;

/** Learners type things out: no copying from the page and no pasting in (ADR-0030). Moving one's own text around an editor
 *  still works, and data-allow-paste opens the places nobody should retype: a key, a link, a transcript.
 *  A nudge, not a lock: the browser's own tools get round it. */
export default function HandsOn({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState(0); // counts, so a second try shows it again
  const own = useRef<string | null>(null);

  useEffect(() => {
    const block = (event: Event) => {
      event.preventDefault();
      event.stopImmediatePropagation(); // the code editor listens too
      setNotice((n) => n + 1);
    };
    const onCopy = (event: ClipboardEvent) => {
      if (!inside(event, "[data-allow-paste]") && !inside(event, EDITABLE)) block(event);
    };
    // After the editor has filled the clipboard: what the learner copied or cut from their own work.
    const remember = (event: ClipboardEvent) => {
      const field = event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLInputElement ? event.target : null;
      own.current = event.clipboardData?.getData("text/plain") || (field?.value.slice(field.selectionStart ?? 0, field.selectionEnd ?? 0) ?? "");
    };
    const onPaste = (event: ClipboardEvent) => {
      if (inside(event, "[data-allow-paste]")) return;
      const text = event.clipboardData?.getData("text/plain") ?? "";
      if (!own.current || !sameText(text, own.current)) block(event);
    };
    const onDrop = (event: DragEvent) => {
      if (!inside(event, "[data-allow-paste]")) block(event);
    };
    window.addEventListener("copy", onCopy, true);
    window.addEventListener("cut", onCopy, true);
    window.addEventListener("copy", remember);
    window.addEventListener("cut", remember);
    window.addEventListener("paste", onPaste, true);
    window.addEventListener("drop", onDrop, true);
    return () => {
      window.removeEventListener("copy", onCopy, true);
      window.removeEventListener("cut", onCopy, true);
      window.removeEventListener("copy", remember);
      window.removeEventListener("cut", remember);
      window.removeEventListener("paste", onPaste, true);
      window.removeEventListener("drop", onDrop, true);
    };
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(0), NOTICE_MS);
    return () => window.clearTimeout(timer);
  }, [notice]);

  return (
    <>
      {children}
      <p role="status" className={notice ? "fixed bottom-6 left-1/2 z-[60] w-max max-w-[90vw] -translate-x-1/2 rounded-xl border border-violet-400/40 bg-[#1a2054] px-4 py-3 text-sm text-white shadow-2xl" : "sr-only"}>
        {notice > 0 && "Type it out yourself: copying and pasting are off while you learn."}
      </p>
    </>
  );
}
