type Props = {
  sampleText?: string;
  sampleInput?: string | null;
  expectedOutput?: string | null;
};

/** Sample input/output preview card. */
export default function ProblemSampleOutput({ sampleText, sampleInput, expectedOutput }: Props) {
  const outputBody = expectedOutput?.trim() || "Correct result expected";
  const singleLine = !outputBody.includes("\n");

  return (
    <div className="mt-6">
      <h4 className="mb-2.5 text-sm font-semibold text-white">Sample Output</h4>
      <div className="rounded-xl border border-[#1e2a5e]/70 bg-[#080e28]/90 px-4 py-3.5 font-mono text-xs sm:text-[13px]">
        <div className="min-w-0 space-y-1 leading-relaxed">
          {sampleText ? (
            <pre className="whitespace-pre-wrap text-[#e2e8f0]">{sampleText}</pre>
          ) : (
            <>
              {sampleInput && <p className="truncate text-[#e2e8f0]">{sampleInput}</p>}
              {singleLine ? (
                <p className="text-[#94a3b8]">// Output: <span className="text-[#cbd5e1]">{outputBody}</span></p>
              ) : (
                <pre className="whitespace-pre-wrap text-[#cbd5e1]"><span className="text-[#64748b]">// Output:{"\n"}</span>{outputBody}</pre>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
