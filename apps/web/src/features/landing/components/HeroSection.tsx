import Link from "next/link";
import {
  Play,
  GraduationCap,
  Code2,
  Brain,
} from "lucide-react";

const features = [
  { icon: GraduationCap, title: "Personalized", subtitle: "learning" },
  { icon: Code2, title: "Hands-on", subtitle: "practice" },
  { icon: Brain, title: "Designed for", subtitle: "independence" },
];

function HeroSection() {
  return (
    <section className="relative mx-auto flex min-h-[650px] max-w-7xl flex-col items-center justify-center px-6 py-20 text-center">

      {/* Left callout */}
      <div className="absolute left-5 top-32 hidden text-left text-xs text-white/80 md:block lg:left-10">
        <p>Not just answers.</p>
        <p className="font-semibold text-white">Real progress.</p>
      </div>

      {/* Right callout */}
      <div className="absolute right-5 top-32 hidden text-right text-xs text-white/80 md:block lg:right-10">
        <p>Practice today.</p>
        <p className="font-semibold text-white">Build tomorrow.</p>
      </div>

      {/* Main hero content */}
      <div className="relative z-10 max-w-3xl">

        <p className="mb-6 text-sm font-medium text-indigo-200">
          An independent learning system
        </p>

        <h1 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl md:text-6xl">
          Learn to code with AI.
          <br />
          Then{" "}
          <span className="bg-gradient-to-r from-indigo-300 to-purple-300 bg-clip-text text-transparent">
            without it.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">
          Practice with guidance, build real understanding,
          and gradually rely less on AI — so the skill stays with you.
        </p>

        {/* Action buttons */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/register"
            className="inline-flex items-center justify-center rounded-lg bg-blue-500 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
          >
            Get Started
          </Link>

          <a
            href="#features"
            className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-white transition hover:text-indigo-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-blue-700">
              <Play size={13} fill="currentColor" />
            </span>
            Watch Demo
          </a>
        </div>

        {/* Feature indicators */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-5 sm:gap-7">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="flex items-center gap-2 text-left"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-white/20 text-white">
                  <Icon size={20} />
                </div>

                <div className="text-[11px] leading-4 text-white">
                  <p>{feature.title}</p>
                  <p>{feature.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

export default HeroSection;