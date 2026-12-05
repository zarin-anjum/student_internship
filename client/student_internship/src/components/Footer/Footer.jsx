import { Link } from 'react-router-dom'
import { GraduationCap, Mail, MapPin, Zap, Briefcase, Shield, Users, Globe, Bell } from 'lucide-react'

const Footer = () => {
  const year = new Date().getFullYear()

  return (
    <footer className="bg-purple-950 dark:bg-purple-950 border-t border-purple-900">

      {/* Main Footer Grid */}
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand + About */}
          <div className="flex flex-col gap-5">
            <Link to="/" className="flex items-center gap-2 w-fit">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-600">
                <GraduationCap className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-bold text-white">
                Skill<span className="text-purple-400">Bridge</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-gray-400">
              A university-focused internship portal that connects students with verified companies — and tells you exactly which skills you're missing before you apply.
            </p>
            {/* Social Links */}
            <div className="flex items-center gap-3">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-900 text-white transition-colors hover:bg-purple-600 hover:text-white"
                aria-label="Facebook"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-900 text-white transition-colors hover:bg-purple-600 hover:text-white"
                aria-label="LinkedIn"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-900 text-white transition-colors hover:bg-purple-600 hover:text-white"
                aria-label="X / Twitter"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Pages */}
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-white">
              Pages
            </h3>
            <ul className="flex flex-col gap-3">
              {[
                { label: 'Home', to: '/' },
                { label: 'Browse Listings', to: '/listings' },
                { label: 'Login', to: '/login' },
                { label: 'Register', to: '/register' },
              ].map(({ label, to }) => (
                <li key={label}>
                  <Link
                    to={to}
                    className="text-sm text-gray-400 transition-colors hover:text-purple-400"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Features */}
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-white">
              Features
            </h3>
            <ul className="flex flex-col gap-3">
              {[
                { label: 'Skill Gap Analyzer', icon: Zap },
                { label: 'Application Tracking', icon: Briefcase },
                { label: 'Faculty Endorsements', icon: Shield },
                { label: 'Placement Analytics', icon: Users },
                { label: 'Verified Companies', icon: Globe },
                { label: 'Real-time Alerts', icon: Bell },
              ].map(({ label, icon: Icon }) => (
                <li key={label} className="flex items-center gap-2">
                  <Icon className="h-3.5 w-3.5 shrink-0 text-purple-400" />
                  <span className="text-sm text-gray-400">{label}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-white">
              Contact
            </h3>
            <ul className="flex flex-col gap-3">
              <li className="flex items-start gap-2">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-purple-400" />
                <a
                  href="mailto:support@skillbridge.edu"
                  className="text-sm text-gray-400 transition-colors hover:text-purple-400"
                >
                  support@skillbridge.edu
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-purple-400" />
                <span className="text-sm text-gray-400">
                  Chittagong, Bangladesh
                </span>
              </li>
            </ul>
          </div>

        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-purple-900">
        <div className="mx-auto flex max-w-6xl justify-center px-6 py-5">
          <p className="text-xs text-gray-500">
            © {year} SkillBridge. All rights reserved.
          </p>
        </div>
      </div>

    </footer>
  )
}

export default Footer