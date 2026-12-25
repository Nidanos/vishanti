type Props = { size?: "xs" | "sm" | "md" };

const SIZES = { xs: "size-4", sm: "size-6", md: "size-8" };

/** Reusable warm glowing golden lightbulb icon matching Image 2 mocks. */
export default function HintBulbIcon({ size = "md" }: Props) {
  return (
    <span className={`relative inline-flex shrink-0 items-center justify-center ${SIZES[size]}`}>
      <span className="absolute inset-0 rounded-full bg-amber-400/25 blur-sm" aria-hidden="true" />
      <svg viewBox="0 0 32 32" className="relative size-full drop-shadow-[0_0_8px_rgba(251,191,36,0.55)]" aria-hidden="true">
        <defs>
          <radialGradient id="hintBulbGrad" cx="45%" cy="35%" r="60%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#d97706" />
          </radialGradient>
        </defs>
        <path d="M16 3a8.5 8.5 0 0 0-5.4 15.1c.9.8 1.5 1.8 1.7 2.9h7.4c.2-1.1.8-2.1 1.7-2.9A8.5 8.5 0 0 0 16 3Z" fill="url(#hintBulbGrad)" />
        <path d="M12.5 8.5a4.5 4.5 0 0 1 3.2-2.2" stroke="#fffbeb" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.75" />
        <rect x="12.5" y="22.2" width="7" height="2" rx="1" fill="#94a3b8" />
        <rect x="13.2" y="25" width="5.6" height="2" rx="1" fill="#64748b" />
        <path d="M14.3 27.6h3.4a1.2 1.2 0 0 1-1.7 1.1 1.2 1.2 0 0 1-1.7-1.1Z" fill="#475569" />
      </svg>
    </span>
  );
}
