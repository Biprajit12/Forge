import { OnboardingProvider, useOnboarding } from '../contexts/OnboardingContext'
import { OnboardingShell } from '../components/onboarding/OnboardingShell'
import { StepGoal } from '../components/onboarding/StepGoal'
import { StepExperience } from '../components/onboarding/StepExperience'
import { StepStats } from '../components/onboarding/StepStats'
import { StepSchedule } from '../components/onboarding/StepSchedule'

function OnboardingFlow() {
  const { step, prevStep } = useOnboarding()

  const stepComponents: Record<1 | 2 | 3 | 4, React.ReactNode> = {
    1: <StepGoal />,
    2: <StepExperience />,
    3: <StepStats />,
    4: <StepSchedule />,
  }

  return (
    <OnboardingShell currentStep={step} totalSteps={4} onBack={prevStep}>
      {stepComponents[step]}
    </OnboardingShell>
  )
}

export function OnboardingPage() {
  return (
    <OnboardingProvider>
      <OnboardingFlow />
    </OnboardingProvider>
  )
}
