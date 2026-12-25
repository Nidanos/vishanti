import Link from "next/link";
import { VishantiLogoIcon } from "@/features/auth/layout/VishantiLogoIcon";

function LandingNavbar() {
  return (
    <header className="relative z-20 mx-auto mt-5 w-[95%] max-w-7xl">
      <nav className="flex items-center justify-between rounded-2xl border border-white/20 bg-white/15 px-4 py-3 shadow-lg shadow-black/5 backdrop-blur-xl sm:px-6">

        {/* Brand Logo */}
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1E1645] to-[#040714] border border-cyan-400/30 text-white shadow-md shadow-cyan-950/40 overflow-hidden">
            <VishantiLogoIcon size={34} />
          </span>

          <span className="flex flex-col">
            <span className="text-base font-bold leading-tight text-white">
              Vishanti
            </span>

            <span className="text-[10px] leading-tight text-white/75">
              The self-fading tutor
            </span>
          </span>
        </Link>

        {/* Navigation Links */}
        <div className="hidden items-center md:flex">
          <a
            href="#features"
            className="rounded-lg px-2 py-1 text-sm font-medium text-white/90 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            Features
          </a>
        </div>

        {/* Authentication Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/login"
            className="rounded-xl border border-white/10 bg-slate-950/30 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-950/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 sm:px-5 sm:text-sm"
          >
            Log In
          </Link>

          <Link
            href="/register"
            className="inline-flex items-center justify-center rounded-xl bg-blue-500 px-3 py-2 text-xs font-semibold text-white shadow-md shadow-blue-950/20 transition hover:bg-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 sm:px-5 sm:text-sm"
          >
            Get Started
          </Link>
        </div>

      </nav>
    </header>
  );
}

export default LandingNavbar;