import { Link } from 'react-router-dom'
import { ArrowRight, BrainCircuit, CheckCircle2, Zap } from 'lucide-react'

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden bg-[#0f0a1e] px-4 pb-24 pt-16">
      {/* ── Background layers ── */}
      {/* Large center glow */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-125 w-200 -translate-x-1/2 rounded-full bg-purple-600/20 blur-[100px]" />
      {/* Left accent */}
      <div className="pointer-events-none absolute -left-32 top-20 h-64 w-64 rounded-full bg-indigo-600/20 blur-3xl" />
      {/* Right accent */}
      <div className="pointer-events-none absolute -right-20 bottom-10 h-48 w-48 rounded-full bg-purple-500/20 blur-3xl" />
      {/* Subtle dot grid */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#7c3aed15_1px,transparent_1px)] bg-size-[28px_28px]" />

      <div className="relative mx-auto max-w-6xl">
        <div className="grid items-center gap-10 lg:grid-cols-2">

          {/* ── Left: Text ── */}
          <div className="flex flex-col items-start">
            {/* Badge */}
            <div className="mb-6 flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-1.5 text-xs font-medium text-purple-300">
              <span className="flex h-1.5 w-1.5 rounded-full bg-purple-400" />
              Now live — Find internships near you
            </div>

            {/* Headline */}
            <h1 className="text-5xl font-black leading-[1.1] tracking-tight text-white sm:text-6xl">
              Land Your{' '}
              <span className="relative inline-block">
                <span className="bg-linear-to-r from-purple-400 via-violet-400 to-indigo-400 bg-clip-text text-transparent">
                  Dream
                </span>
              </span>
              <br />
              Internship.
            </h1>

            <p className="mt-5 max-w-md text-base leading-relaxed text-gray-400">
              SkillBridge is the university internship portal that tells you <span className="text-white">exactly which skills you're missing</span> — before you apply.
            </p>

            {/* CTA */}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/listings"
                className="flex items-center gap-2 rounded-xl bg-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-900/50 transition hover:bg-purple-500"
              >
                Browse Listings <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/10"
              >
                Get Started Free
              </Link>
            </div>

            {/* Social proof */}
            <div className="mt-10 flex items-center gap-6 border-t border-white/10 pt-8">
              {[
                { value: '120+', label: 'Listings' },
                { value: '50+', label: 'Companies' },
                { value: '200+', label: 'Placed' },
              ].map(s => (
                <div key={s.label}>
                  <p className="text-xl font-bold text-white">{s.value}</p>
                  <p className="text-xs text-gray-500">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Right: Skill Gap UI Preview ── */}
          <div className="hidden lg:flex lg:justify-end">
            <div className="relative w-full max-w-100">
              {/* Outer glow ring */}
              <div className="absolute -inset-1 rounded-3xl bg-linear-to-br from-purple-600/40 to-indigo-600/20 blur-xl" />

              {/* Main card */}
              <div className="relative rounded-2xl border border-white/10 bg-[#1a1030] p-6 shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-600">
                      <BrainCircuit className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">Skill Gap Report</p>
                      <p className="text-xs text-gray-500">Frontend Developer Intern</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-400">Live</span>
                </div>

                {/* Match score */}
                <div className="mt-5">
                  <div className="flex items-end justify-between">
                    <p className="text-xs font-medium text-gray-400">Match Score</p>
                    <p className="text-3xl font-black text-white">72<span className="text-lg text-purple-400">%</span></p>
                  </div>
                  {/* Progress bar */}
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div className="h-full w-[72%] rounded-full bg-linear-to-r from-purple-500 to-indigo-500 shadow-lg shadow-purple-500/30" />
                  </div>
                </div>

                {/* Skills comparison */}
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-emerald-500/10 p-3">
                    <p className="mb-2 text-xs font-semibold text-emerald-400">You have</p>
                    {['React', 'JavaScript', 'CSS'].map(s => (
                      <div key={s} className="mt-1.5 flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                        <span className="text-xs text-gray-300">{s}</span>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl bg-red-500/10 p-3">
                    <p className="mb-2 text-xs font-semibold text-red-400">Missing</p>
                    {['TypeScript', 'Docker', 'Jest'].map(s => (
                      <div key={s} className="mt-1.5 flex items-center gap-2">
                        <span className="h-3.5 w-3.5 shrink-0 flex items-center justify-center rounded-full border border-red-500/50 text-[8px] text-red-400">✕</span>
                        <span className="text-xs text-gray-300">{s}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Suggestion */}
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-purple-500/20 bg-purple-500/10 p-3">
                  <Zap className="mt-0.5 h-4 w-4 shrink-0 text-purple-400" />
                  <div>
                    <p className="text-xs font-semibold text-purple-300">Top suggestion</p>
                    <p className="mt-0.5 text-xs text-gray-400">Start with TypeScript — it covers 2 job requirements in this listing.</p>
                  </div>
                </div>

                {/* Apply button */}
                <button className="mt-4 w-full rounded-xl bg-purple-600 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-500">
                  Apply Now
                </button>
              </div>

              {/* Floating status badge */}
              <div className="absolute -bottom-4 -left-4 flex items-center gap-2 rounded-xl border border-white/10 bg-[#1a1030] px-4 py-2.5 shadow-xl">
                <span className="flex h-2 w-2 rounded-full bg-emerald-400 shadow-lg shadow-emerald-500/50" />
                <p className="text-xs font-medium text-white">Application Shortlisted</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

export default HeroSection