import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Briefcase, MapPin, Calendar, Tag, Plus, X } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext'
import { auth } from '../../../firebase'

const DOMAINS = ['Web Dev', 'Data', 'Backend', 'Design', 'Mobile', 'Security', 'DevOps', 'Other']

const PostListing = () => {
  const { userProfile } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [skillInput, setSkillInput] = useState('')

  const [form, setForm] = useState({
    title: '',
    description: '',
    domain: '',
    location: '',
    requiredSkills: [],
    deadline: '',
  })

  const set = field => e => setForm(prev => ({ ...prev, [field]: e.target.value }))

  const addSkill = () => {
    const skill = skillInput.trim()
    if (skill && !form.requiredSkills.includes(skill)) {
      setForm(prev => ({ ...prev, requiredSkills: [...prev.requiredSkills, skill] }))
      setSkillInput('')
    }
  }

  const removeSkill = skill => {
    setForm(prev => ({ ...prev, requiredSkills: prev.requiredSkills.filter(s => s !== skill) }))
  }

  const handleKeyDown = e => {
    if (e.key === 'Enter') { e.preventDefault(); addSkill() }
  }

  const handleSubmit = async () => {
    setError('')
    if (!form.title || !form.description || !form.domain || !form.location || !form.deadline) {
      setError('Please fill in all required fields.')
      return
    }
    if (form.requiredSkills.length === 0) {
      setError('Add at least one required skill.')
      return
    }

    setLoading(true)
    try {
      const token = await auth.currentUser.getIdToken()
      const res = await fetch('http://localhost:5000/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.message || 'Failed to post listing')
      }

      navigate('/company/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 dark:bg-gray-950">
      <div className="mx-auto max-w-2xl">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Post a Listing</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Fill in the details to post a new internship listing
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">

          {error && (
            <div className="mb-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-5">

            {/* Title */}
            <Field label="Job Title *" icon={Briefcase}>
              <input
                type="text"
                placeholder="e.g. Frontend Developer Intern"
                value={form.title}
                onChange={set('title')}
                className={inputClass}
              />
            </Field>

            {/* Domain */}
            <Field label="Domain *" icon={Tag}>
              <select value={form.domain} onChange={set('domain')} className={inputClass}>
                <option value="">Select a domain</option>
                {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </Field>

            {/* Location */}
            <Field label="Location *" icon={MapPin}>
              <input
                type="text"
                placeholder="e.g. Dhaka, BD or Remote"
                value={form.location}
                onChange={set('location')}
                className={inputClass}
              />
            </Field>

            {/* Deadline */}
            <Field label="Application Deadline *" icon={Calendar}>
              <input
                type="date"
                value={form.deadline}
                onChange={set('deadline')}
                className={inputClass}
              />
            </Field>

            {/* Description */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Job Description *
              </label>
              <textarea
                rows={4}
                placeholder="Describe the role, responsibilities, and what the intern will learn..."
                value={form.description}
                onChange={set('description')}
                className={`${inputClass} resize-none`}
              />
            </div>

            {/* Required Skills */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Required Skills *
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. React, Python, SQL"
                  value={skillInput}
                  onChange={e => setSkillInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className={`${inputClass} flex-1`}
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="flex items-center gap-1 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-600"
                >
                  <Plus className="h-4 w-4" /> Add
                </button>
              </div>
              {form.requiredSkills.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {form.requiredSkills.map(skill => (
                    <span
                      key={skill}
                      className="flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1 text-sm font-medium text-purple-600 dark:bg-purple-950/30 dark:text-purple-400"
                    >
                      {skill}
                      <button onClick={() => removeSkill(skill)}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <p className="text-xs text-gray-400 dark:text-gray-500">
                Press Enter or click Add to add a skill
              </p>
            </div>

          </div>

          {/* Actions */}
          <div className="mt-6 flex gap-3">
            <button
              onClick={() => navigate('/company/dashboard')}
              className="flex-1 rounded-lg border border-gray-200 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 rounded-lg bg-purple-600 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-60 dark:bg-purple-500 dark:hover:bg-purple-600"
            >
              {loading ? 'Posting...' : 'Post Listing'}
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}

const inputClass = "w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 outline-none transition focus:border-purple-400 focus:ring-2 focus:ring-purple-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500 dark:focus:border-purple-500 dark:focus:ring-purple-900/30"

const Field = ({ label, icon: Icon, children }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
    <div className="relative">
      <Icon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
      {children}
    </div>
  </div>
)

export default PostListing