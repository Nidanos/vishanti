const WAVE = "M 2 6 Q 8 1, 14 6 T 26 6 T 38 6 T 50 6";

/** Account header matching Image 2 with motivational quote and glowing mountain peak. */
export default function AccountHeader() {
  return (
    <header className="flex flex-col gap-6 pt-1 md:flex-row md:items-center md:justify-between">
      <div className="min-w-0">
        <p className="text-xs sm:text-[13px] font-medium text-[#818cf8]">Account</p>
        <h1 className="mt-1.5 text-3xl sm:text-4xl font-bold tracking-tight text-white">Account</h1>
        <p className="mt-1.5 text-sm text-[#cbd5e1]">Manage your profile and learning preferences.</p>
      </div>

      <div className="hidden items-center gap-6 md:flex">
        <div className="flex items-start gap-2.5 text-left">
          <span className="text-3xl font-serif leading-none text-[#8b5cf6]" aria-hidden="true">“</span>
          <div>
            <p className="text-xs sm:text-[13px] leading-snug text-[#e2e8f0]">
              A better you<br />builds a brighter tomorrow.
            </p>
            <span className="mt-2 block h-0.5 w-6 rounded-full bg-gradient-to-r from-[#6366f1] to-[#a855f7]" />
          </div>
        </div>

        <div className="relative hidden items-end gap-2 lg:flex" aria-hidden="true">
          <svg viewBox="0 0 130 68" className="h-16 w-32 drop-shadow-[0_0_16px_rgba(139,92,246,0.35)]">
            <defs>
              <linearGradient id="peakGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#0d1435" stopOpacity="0.05" />
              </linearGradient>
            </defs>
            <path d="M5 64 L36 32 L60 52 L92 16 L126 64 Z" fill="url(#peakGrad)" stroke="#6366f1" strokeOpacity="0.4" strokeWidth="1.2" />
            <line x1="92" y1="16" x2="92" y2="5" stroke="#c084fc" strokeWidth="1.6" />
            <path d="M92 5 L103 8.5 L92 12 Z" fill="#a855f7" />
          </svg>
          <div className="mb-3 flex flex-col items-start -rotate-6 text-[11px] italic leading-tight text-[#818cf8]">
            <span>Keep</span><span className="pl-1">Learning</span>
            <svg className="mt-1 h-2.5 w-12 text-[#8b5cf6]/80" viewBox="0 0 54 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d={WAVE} /></svg>
          </div>
        </div>
      </div>
    </header>
  );
}
