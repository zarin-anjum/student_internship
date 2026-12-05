import { BrainCircuit, ShieldCheck, BadgeCheck, Bell } from 'lucide-react'

const WHY_CARDS = [
  {
    icon: BrainCircuit,
    title: 'Skill Gap Analyzer',
    desc: 'See your match score and missing skills for any listing before you apply — no more blind rejections.',
    color: 'bg-purple-600',
    light: 'bg-purple-50 dark:bg-purple-950/30',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Companies',
    desc: 'Every company on SkillBridge is reviewed and approved by faculty before posting listings.',
    color: 'bg-emerald-600',
    light: 'bg-emerald-50 dark:bg-emerald-950/30',
  },
  {
    icon: BadgeCheck,
    title: 'Faculty Endorsed',
    desc: 'Faculty can endorse your skills directly on your profile, boosting credibility with recruiters.',
    color: 'bg-blue-600',
    light: 'bg-blue-50 dark:bg-blue-950/30',
  },
  {
    icon: Bell,
    title: 'Real-time Notifications',
    desc: 'Get instant alerts when you are shortlisted, accepted, or when new listings match your profile.',
    color: 'bg-orange-500',
    light: 'bg-orange-50 dark:bg-orange-950/30',
  },
]

const WhySkillBridge = () => {
  return (
    <section className="bg-white px-4 py-16 dark:bg-gray-900">
      <div className="mx-auto max-w-5xl">
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-purple-500 dark:text-purple-400">
          Why SkillBridge
        </p>
        <h2 className="mt-1 text-center text-2xl font-bold text-gray-900 dark:text-white">
          Built for university students
        </h2>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {WHY_CARDS.map(card => (
            <div
              key={card.title}
              className="flex gap-4 rounded-xl border border-gray-200 bg-purple-50 p-5 dark:border-gray-700 dark:bg-gray-950"
            >
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.color}`}>
                <card.icon className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">{card.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-gray-500 dark:text-gray-400">{card.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default WhySkillBridge