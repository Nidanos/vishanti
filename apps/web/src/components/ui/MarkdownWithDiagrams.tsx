import Markdown from "./Markdown";
import MermaidDiagram from "./MermaidDiagram";

const DIAGRAM = /^```mermaid\n([\s\S]*?)^```$/m; // split() keeps the captured diagram at every odd place

/** AI-written Markdown, with its Mermaid blocks drawn. */
export default function MarkdownWithDiagrams({ text }: { text: string }) {
  return (
    <div className="space-y-4">
      {text.split(DIAGRAM).map((part, i) => i % 2 ? <MermaidDiagram key={i} source={part} /> : <Markdown key={i} text={part} className="break-words text-[15px] leading-7 text-indigo-100" />)}
    </div>
  );
}
