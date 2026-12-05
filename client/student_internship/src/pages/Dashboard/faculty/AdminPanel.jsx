import { useState, useEffect, useMemo } from 'react'
import {
  Users, GraduationCap, Building2, BookOpen,
  Search, RefreshCw, CheckCircle2, Clock, X,
} from 'lucide-react'
import { auth } from '../../../firebase'

const ROLE_STYLES = {
  student: 'bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400',
  company: 'bg-orange-50 text-orange-600 dark:bg-orange-950/30 dark:text-orange-400',
  faculty: 'bg-purple-50 text-purple-600 dark:bg-purple-950/30 dark:text-purple-400',
}

const TABS = [
  { label: 'All', value: 'all' },
  { label: 'Students', value: 'student' },
  { label: 'Companies', value: 'company' },
  { label: 'Faculty', value: 'faculty' },
]

const formatDate = d =>
  new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

const AdminPanel = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [search, setSearch] = useState('')

  // ── API INTEGRATION POINT ──
  // GET /api/users/all  (faculty only) — returns every document in the users collection
  const fetchUsers = async () => {
    setLoading(true)
    setError('')
    try {
      const token = await auth.currentUser.getIdToken()
      const res = await fetch('http://localhost:5000/api/users/all', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Failed to load users')
      setUsers(data)
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Cannot reach the backend. Make sure the server is running on port 5000.'
          : err.message
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const counts = useMemo(() => ({
    all: users.length,
    student: users.filter(u => u.role === 'student').length,
    company: users.filter(u => u.role === 'company').length,
    faculty: users.filter(u => u.role === 'faculty').length,
  }), [users])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return users.filter(u => {
      const matchRole = roleFilter === 'all' || u.role === roleFilter
      const haystack = [u.fullName, u.companyName, u.email, u.university, u.department, u.industry]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return matchRole && haystack.includes(q)
    })
  }, [users, roleFilter, search])

  const stats = [
    { label: 'Total Users', value: counts.all, icon: Users, color: 'bg-purple-600' },
    { label: 'Students', value: counts.student, icon: GraduationCap, color: 'bg-blue-600' },
    { label: 'Companies', value: counts.company, icon: Building2, color: 'bg-orange-500' },
    { label: 'Faculty', value: counts.faculty, icon: BookOpen, color: 'bg-emerald-600' },
  ]

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 dark:bg-gray-950">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Panel</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              All registered users from the database
            </p>
          </div>
          <button
            onClick={fetchUsers}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        {/* Stat cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(stat => (
            <div key={stat.label} className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{stat.label}</p>
                  <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                </div>
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${stat.color}`}>
                  <stat.icon className="h-5 w-5 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {TABS.map(tab => (
              <button
                key={tab.value}
                onClick={() => setRoleFilter(tab.value)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  roleFilter === tab.value
                    ? 'bg-purple-600 text-white dark:bg-purple-500'
                    : 'border border-gray-200 bg-white text-gray-600 hover:border-purple-200 hover:text-purple-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400'
                }`}
              >
                {tab.label}
                <span className={`ml-2 rounded-full px-1.5 py-0.5 text-xs ${
                  roleFilter === tab.value ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500 dark:bg-gray-800'
                }`}>
                  {counts[tab.value]}
                </span>
              </button>
            ))}
          </div>

          <div className="relative sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search name, email, university..."
              className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-9 text-sm text-gray-900 placeholder-gray-400 outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder-gray-500 dark:focus:border-purple-500 dark:focus:ring-purple-900/30"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="mt-4 overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          {loading ? (
            <p className="py-16 text-center text-sm text-gray-400">Loading users...</p>
          ) : error ? (
            <div className="py-16 text-center">
              <p className="text-sm text-red-500">{error}</p>
              <button onClick={fetchUsers} className="mt-3 text-sm font-semibold text-purple-600 hover:underline dark:text-purple-400">
                Try again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <p className="py-16 text-center text-sm text-gray-400">No users found</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-100 bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:border-gray-800 dark:bg-gray-800/50 dark:text-gray-400">
                  <tr>
                    <th className="px-5 py-3 font-semibold">User</th>
                    <th className="px-5 py-3 font-semibold">Role</th>
                    <th className="px-5 py-3 font-semibold">Details</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {filtered.map(u => {
                    const name = u.role === 'company' ? u.companyName : u.fullName
                    const details = u.role === 'company'
                      ? u.industry
                      : [u.department, u.university].filter(Boolean).join(' · ')
                    return (
                      <tr key={u._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/40">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-100 text-sm font-bold text-purple-600 dark:bg-purple-900/40 dark:text-purple-400">
                              {(name || u.email)?.[0]?.toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 dark:text-white">{name || '—'}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${ROLE_STYLES[u.role]}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-gray-600 dark:text-gray-400">{details || '—'}</td>
                        <td className="px-5 py-4">
                          {u.role === 'company' ? (
                            <span className={`flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                              u.isVerified
                                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400'
                                : 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400'
                            }`}>
                              {u.isVerified ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                              {u.isVerified ? 'Verified' : 'Pending'}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-500 dark:text-gray-400">Active</span>
                          )}
                        </td>
                        <td className="px-5 py-4 text-gray-500 dark:text-gray-400">{formatDate(u.createdAt)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {!loading && !error && (
          <p className="mt-3 text-xs text-gray-400 dark:text-gray-500">
            Showing {filtered.length} of {users.length} users
          </p>
        )}
      </div>
    </div>
  )
}

export default AdminPanel
