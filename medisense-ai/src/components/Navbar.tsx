import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity,
  MessageCircle,
  FileText,
  LayoutDashboard,
  LogIn,
  UserPlus,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { useState } from 'react'

const publicLinks = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/symptom-checker', label: 'Symptom Checker', icon: Activity },
  { to: '/report-analyzer', label: 'Report Analyzer', icon: FileText },
  { to: '/chatbot', label: 'Health Chatbot', icon: MessageCircle },
]

const authLinks = [
  { to: '/login', label: 'Login', icon: LogIn },
  { to: '/signup', label: 'Sign Up', icon: UserPlus },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const token = localStorage.getItem('token')

  const handleLogout = () => {
    localStorage.removeItem('token')
    setMobileOpen(false)
    navigate('/login')
  }

  const linkClass = (to: string) =>
    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      pathname === to ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-100'
    }`

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <Link
          to="/"
          className="flex items-center gap-2 font-bold text-lg sm:text-xl text-blue-600 shrink-0"
          onClick={() => setMobileOpen(false)}
        >
          <Activity size={26} />
          <span className="hidden sm:inline">MediSense AI</span>
          <span className="sm:hidden">MediSense</span>
        </Link>

        <button
          type="button"
          className="md:hidden inline-flex items-center justify-center rounded-lg p-2 text-gray-600 hover:bg-gray-100"
          onClick={() => setMobileOpen(v => !v)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <div className="hidden md:flex gap-1 items-center">
          {publicLinks.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className={linkClass(to)}>
              <Icon size={16} /> {label}
            </Link>
          ))}

          {!token ? (
            authLinks.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to} className={linkClass(to)}>
                <Icon size={16} /> {label}
              </Link>
            ))
          ) : (
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut size={16} /> Logout
            </button>
          )}
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 py-3 shadow-sm">
          <div className="grid gap-2">
            {publicLinks.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={linkClass(to)}
              >
                <Icon size={16} /> {label}
              </Link>
            ))}

            {!token ? (
              authLinks.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={linkClass(to)}
                >
                  <Icon size={16} /> {label}
                </Link>
              ))
            ) : (
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors text-left"
              >
                <LogOut size={16} /> Logout
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}