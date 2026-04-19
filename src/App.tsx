import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { WorkoutProvider } from './contexts/WorkoutContext'
import { ProgressProvider } from './contexts/ProgressContext'
import { DietProvider } from './contexts/DietContext'
import { ProtectedRoute } from './components/ui/ProtectedRoute'
import { AppShell } from './components/layout/AppShell'
import { LandingPage } from './pages/LandingPage'
import { SignInPage } from './pages/SignInPage'
import { SignUpPage } from './pages/SignUpPage'
import { OnboardingPage } from './pages/OnboardingPage'
import { ProgressPage } from './pages/ProgressPage'
import DashboardPage from './pages/DashboardPage'
import WorkoutsPage from './pages/WorkoutsPage'
import ExerciseLibraryPage from './pages/ExerciseLibraryPage'
import DietPage from './pages/DietPage'
import MetabolismToolPage from './pages/MetabolismToolPage'

// ---------------------------------------------------------------------------
// Root app
// ---------------------------------------------------------------------------

export default function App() {
  return (
    <AuthProvider>
      <WorkoutProvider>
        <DietProvider>
          <ProgressProvider>
            <Routes>
              {/* Public */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/sign-in" element={<SignInPage />} />
              <Route path="/sign-up" element={<SignUpPage />} />

              {/* Requires auth (onboarding check handled inside) */}
              <Route path="/onboarding" element={<OnboardingPage />} />

              {/* Protected — requires auth + onboarding complete */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <AppShell>
                      <DashboardPage />
                    </AppShell>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/workouts"
                element={
                  <ProtectedRoute>
                    <AppShell>
                      <WorkoutsPage />
                    </AppShell>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/library"
                element={
                  <ProtectedRoute>
                    <AppShell>
                      <ExerciseLibraryPage />
                    </AppShell>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/diet"
                element={
                  <ProtectedRoute>
                    <AppShell>
                      <DietPage />
                    </AppShell>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/progress"
                element={
                  <ProtectedRoute>
                    <AppShell>
                      <ProgressPage />
                    </AppShell>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/tools/metabolism"
                element={
                  <ProtectedRoute>
                    <AppShell>
                      <MetabolismToolPage />
                    </AppShell>
                  </ProtectedRoute>
                }
              />

              {/* 404 */}
              <Route
                path="*"
                element={
                  <div className="flex min-h-screen items-center justify-center bg-canvas">
                    <p className="font-display text-2xl text-muted">Page not found</p>
                  </div>
                }
              />
            </Routes>
          </ProgressProvider>
        </DietProvider>
      </WorkoutProvider>
    </AuthProvider>
  )
}
