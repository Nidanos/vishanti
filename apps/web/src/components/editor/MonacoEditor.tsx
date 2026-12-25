import Editor, { loader, type BeforeMount } from "@monaco-editor/react";
import * as monaco from "monaco-editor/editor/editor.api.js";
import "monaco-editor/features/register.all.js";
import "monaco-editor/languages/definitions/cpp/register.js";

// The editor comes from our own site, never a CDN. Loaded only in the browser, by CodeEditor.
window.MonacoEnvironment = { getWorker: () => new Worker(new URL("./editor.worker.ts", import.meta.url), { type: "module" }) };
loader.config({ monaco });

export type CodeEditorProps = {
  value: string;
  onChange: (value: string) => void;
  height?: string;
  readOnly?: boolean;
  language?: string;
};

const handleBeforeMount: BeforeMount = (monaco) => {
  monaco.editor.defineTheme("ai-tutor-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#080e28",
      "editorGutter.background": "#080e28",
      "editorLineNumber.foreground": "#475569",
      "editorLineNumber.activeForeground": "#94a3b8",
      "editor.lineHighlightBackground": "#111a42",
      "editor.selectionBackground": "#253570",
    },
  });
};

export default function MonacoEditor({
  value,
  onChange,
  height = "420px",
  readOnly = false,
  language = "cpp",
}: CodeEditorProps) {
  return (
    <Editor
      height={height}
      language={language}
      value={value}
      onChange={(nextValue) => onChange(nextValue ?? "")}
      beforeMount={handleBeforeMount}
      theme="ai-tutor-dark"
      options={{
        readOnly,
        contextmenu: false, // its Paste goes round HandsOn
        minimap: { enabled: false },
        fontSize: 14,
        lineHeight: 24,
        scrollBeyondLastLine: false,
        automaticLayout: true,
        wordWrap: "on",
        padding: { top: 16, bottom: 16 },
        tabSize: 4,
        insertSpaces: true,
        renderLineHighlight: "line",
        roundedSelection: true,
        cursorBlinking: "smooth",
        fontFamily: "ui-monospace, 'Cascadia Code', Consolas, monospace",
      }}
    />
  );
}
