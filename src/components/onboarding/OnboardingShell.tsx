import { type ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'

interface OnboardingShellProps {
  currentStep: 1 | 2 | 3 | 4
  totalSteps?: number
  onBack: () => void
  children: ReactNode
}

export function OnboardingShell({
  currentStep,
  totalSteps = 4,
  onBack,
  children,
}: OnboardingShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      {/* Top bar */}
      <header className="flex items-center justify-between px-6 py-5">
        {/* Brand */}
        <div className="flex items-center gap-1">
          <span className="font-display text-xl font-semibold text-ink">GYM</span>
          <span className="mb-0.5 h-1.5 w-1.5 self-end rounded-full bg-lime" />
        </div>

        {/* Progress pills */}
        <div className="flex items-center gap-1.5">
          {Array.from({ length: totalSteps }, (_, i) => {
            const stepNum = i + 1
            const isActive = stepNum <= currentStep
            return (
              <div
                key={stepNum}
                className={[
                  'h-1.5 rounded-full transition-all duration-300',
                  isActive ? 'bg-lime' : 'bg-border',
                  stepNum === currentStep ? 'w-8' : 'w-4',
                ].join(' ')}
              />
            )
          })}
        </div>

        {/* Step counter */}
        <span className="min-w-[3rem] text-right text-xs font-medium text-muted">
          {currentStep}/{totalSteps}
        </span>
      </header>

      {/* Back button */}
      <div className="px-6">
        {currentStep > 1 ? (
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 rounded-md p-1 text-sm text-muted transition hover:text-ink"
            aria-label="Go back"
          >
            <ArrowLeft size={16} strokeWidth={2} />
            Back
          </button>
        ) : (
          <div className="h-7" />
        )}
      </div>

      {/* Step content */}
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-8">
        <div className="w-full max-w-lg">{children}</div>
      </main>
    </div>
  )
}
