import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, FileText, Youtube, Settings, LogOut } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/doc', icon: FileText, label: 'Doc Chat' },
  { to: '/video', icon: Youtube, label: 'Video' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const { logout } = useAuthStore()
  const nav = useNavigate()

  return (
    <header className="h-16 border-b border-border bg-surface/80 backdrop-blur-xl sticky top-0 z-40 shrink-0">
      <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
        <Link to="/dashboard" className="font-display font-bold text-lg shrink-0">
          Learn<span className="text-accent">AI</span>
        </Link>

        <nav className="flex items-center gap-1">
          {NAV.map(({ to, icon: Icon, label }) => {
            const active = pathname === to || (to !== '/dashboard' && pathname.startsWith(to))
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-all
                  ${active ? 'bg-accent/15 text-white' : 'text-muted hover:text-white hover:bg-white/5'}`}
              >
                <Icon size={15} />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
