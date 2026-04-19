import { clsx } from 'clsx'

export interface BadgeProps {
  variant?: 'default' | 'lime' | 'muted'
  className?: string
  children: React.ReactNode
}

export function Badge({ variant = 'default', className, children }: BadgeProps) {
  const variants = {
    default: 'bg-surface border border-border text-ink',
    lime: 'bg-lime/20 text-ink border border-lime/30',
    muted: 'text-muted bg-surface border border-border',
  }

  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}
