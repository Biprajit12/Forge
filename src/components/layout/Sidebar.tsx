import { useState, useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Dumbbell,
  BookOpen,
  Salad,
  TrendingUp,
  Calculator,
  Moon,
  Sun,
  LogOut,
} from 'lucide-react'
import { clsx } from 'clsx'
import { useAuth } from '../../contexts/AuthContext'

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', to: '/dashboard' },
  { icon: Dumbbell, label: 'Workouts', to: '/workouts' },
  { icon: BookOpen, label: 'Library', to: '/library' },
  { icon: Salad, label: 'Nutrition', to: '/diet' },
  { icon: Calculator, label: 'Metabolism', to: '/tools/metabolism' },
  { icon: TrendingUp, label: 'Progress', to: '/progress' },
]

function useDarkMode() {
  const [dark, setDark] = useState<boolean>(() =>
    document.documentElement.classList.contains('dark'),
  )

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [dark])

  return { dark, toggle: () => setDark((d) => !d) }
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export function Sidebar() {
  const { profile, signOut } = useAuth()
  const { dark, toggle } = useDarkMode()
  const navigate = useNavigate()

  async function handleSignOut() {
    try {
      await signOut()
      navigate('/')
    } catch {
      // silently fail — user will still land on /
    }
  }

  return (
    <aside className="w-64 bg-surface border-r border-border h-screen flex flex-col fixed left-0 top-0 z-40">
      {/* Brand */}
      <div className="flex items-center gap-2 px-6 py-6 border-b border-border">
        <span className="font-display text-xl font-semibold text-ink tracking-tight">FORGE</span>
        <span className="size-2 rounded-full bg-lime" aria-hidden="true" />
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-1">
        {navItems.map(({ icon: Icon, label, to }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                isActive
                  ? 'bg-lime/20 text-ink font-semibold'
                  : 'text-muted hover:text-ink hover:bg-border/40',
              )
            }
          >
            <Icon className="size-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className="px-3 py-4 border-t border-border flex flex-col gap-2">
        {/* Dark mode toggle */}
        <button
          onClick={toggle}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted hover:text-ink hover:bg-border/40 transition-colors w-full"
          aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {dark ? <Sun className="size-4 shrink-0" /> : <Moon className="size-4 shrink-0" />}
          {dark ? 'Light mode' : 'Dark mode'}
        </button>

        {/* User row */}
        {profile && (
          <div className="flex items-center gap-3 px-3 py-2">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.displayName}
                className="size-8 rounded-full object-cover shrink-0"
              />
            ) : (
              <div className="size-8 rounded-full bg-lime/30 flex items-center justify-center shrink-0">
                <span className="text-xs font-bold text-ink">{getInitials(profile.displayName)}</span>
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-ink truncate">{profile.displayName}</p>
            </div>
            <button
              onClick={handleSignOut}
              className="text-muted hover:text-ink transition-colors p-1 rounded-md hover:bg-border/40"
              aria-label="Sign out"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}
