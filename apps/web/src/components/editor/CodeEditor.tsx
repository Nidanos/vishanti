import { useEffect, useState, type ComponentType } from "react";
import type { CodeEditorProps } from "./MonacoEditor";

/** The code editor. Until its files arrive, or if they never do, a plain text box does the same job. */
export default function CodeEditor(props: CodeEditorProps) {
  const [Monaco, setMonaco] = useState<ComponentType<CodeEditorProps> | null>(null);

  useEffect(() => {
    let active = true;
    import("./MonacoEditor").then((module) => { if (active) setMonaco(() => module.default); }).catch((cause: unknown) => console.error("The code editor didn't load; using a plain text box", cause));
    return () => { active = false; };
  }, []);

  const { value, onChange, height = "420px", readOnly } = props;
  return (
    <div className="overflow-hidden rounded-xl bg-[#080e28]">
      {Monaco ? <Monaco {...props} /> : (
        <textarea
          aria-label="Your code" value={value} onChange={(event) => onChange(event.target.value)} readOnly={readOnly}
          spellCheck={false} autoCapitalize="off" autoCorrect="off" style={{ height }}
          className="block w-full resize-none bg-[#080e28] p-4 font-mono text-sm leading-6 text-white outline-none"
        />
      )}
    </div>
  );
}
