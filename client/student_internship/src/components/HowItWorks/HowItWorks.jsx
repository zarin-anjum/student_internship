const STEPS = [
  {
    step: '01',
    title: 'Register',
    desc: 'Create your profile as a student, company, or faculty. Add your skills and upload your CV.',
  },
  {
    step: '02',
    title: 'Browse & Analyze',
    desc: 'Explore verified listings and run the Skill Gap Analyzer on any role to see your match score.',
  },
  {
    step: '03',
    title: 'Apply',
    desc: 'Submit applications and track their status live — from pending to shortlisted to accepted.',
  },
]

const HowItWorks = () => {
  return (
    <section className="bg-white px-4 pt-12 pb-16 dark:bg-gray-900">
      <div className="mx-auto max-w-5xl">
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-purple-500 dark:text-purple-400">
          How it works
        </p>
        <h2 className="mt-2 text-center text-2xl font-bold text-gray-900 dark:text-white">
          Three steps to your internship
        </h2>

        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {STEPS.map(item => (
            <div
              key={item.step}
              className="rounded-xl border border-purple-100 bg-purple-50 p-6 dark:border-purple-900/30 dark:bg-purple-950/20"
            >
              <span className="text-3xl font-bold text-purple-200 dark:text-purple-800">{item.step}</span>
              <h3 className="mt-3 text-base font-semibold text-gray-900 dark:text-white">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-gray-500 dark:text-gray-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default HowItWorks