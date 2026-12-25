type Props = { lines?: [string, string, string] };

// Clean staggered annotation beneath "Exit Practice" matching Image 2 mock.
export default function PracticeAnnotation({ lines = ["Practice", "today", "Build tomorrow"] }: Props) {
  return (
    <div className="pointer-events-none mr-2 hidden select-none flex-col items-start xl:flex">
      <div className="flex flex-col text-[11px] font-normal italic leading-[1.35] tracking-wide text-[#8b5cf6] -rotate-6">
        <span>{lines[0]}</span>
        <span className="pl-2">{lines[1]}</span>
        <span className="pl-1">{lines[2]}</span>
      </div>
      <svg
        className="mt-1 ml-1 h-2.5 w-16 text-[#6366f1]/80"
        viewBox="0 0 64 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      >
        <path d="M 2 6 Q 8 1, 14 6 T 26 6 T 38 6 T 50 6 T 62 6" />
      </svg>
    </div>
  );
}
