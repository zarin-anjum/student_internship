import { LayoutList, Building2, UserCheck } from 'lucide-react'

const STATS = [
  { value: '120+', label: 'Active Listings', icon: LayoutList },
  { value: '50+', label: 'Verified Companies', icon: Building2 },
  { value: '200+', label: 'Students Placed', icon: UserCheck },
]

const StatsBar = () => {
  return (
    <section className="bg-purple-50 px-4 py-10 dark:bg-gray-950">
      <div className="mx-auto max-w-5xl">
        <div className="grid grid-cols-3 gap-4">
          {STATS.map(stat => (
            <div
              key={stat.label}
              className="flex flex-col items-center gap-2 rounded-xl border border-purple-100 bg-white py-6 dark:border-purple-900/30 dark:bg-purple-950/20"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-600 dark:bg-purple-500">
                <stat.icon className="h-5 w-5 text-white" />
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default StatsBar