import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Dumbbell, BookOpen, Salad, Calculator, TrendingUp } from 'lucide-react'
import { clsx } from 'clsx'

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', to: '/dashboard' },
  { icon: Dumbbell, label: 'Workouts', to: '/workouts' },
  { icon: BookOpen, label: 'Library', to: '/library' },
  { icon: Salad, label: 'Nutrition', to: '/diet' },
  { icon: Calculator, label: 'Metabolism', to: '/tools/metabolism' },
  { icon: TrendingUp, label: 'Progress', to: '/progress' },
]

export function MobileNav() {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 bg-surface border-t border-border flex items-center justify-around pb-safe lg:hidden"
      role="navigation"
      aria-label="Mobile navigation"
    >
      {navItems.map(({ icon: Icon, label, to }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            clsx(
              'flex flex-col items-center gap-0.5 px-3 py-3 text-xs transition-colors',
              isActive ? 'text-lime' : 'text-muted hover:text-ink',
            )
          }
          aria-label={label}
        >
          <Icon className="size-5" />
          <span className="sr-only">{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
