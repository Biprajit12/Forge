import { useNavigate, Link } from 'react-router-dom'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

// ─── Feature data ────────────────────────────────────────────────────────────

const features = [
  {
    emoji: '🏋️',
    title: 'Smart Workouts',
    description: 'Generate personalized sessions from your weekly split',
  },
  {
    emoji: '🥗',
    title: 'Precision Nutrition',
    description: 'Log meals with macro tracking and AI-suggested meal plans',
  },
  {
    emoji: '📈',
    title: 'Visual Progress',
    description: 'Body weight trends, consistency charts, and streak tracking',
  },
  {
    emoji: '🎯',
    title: 'Goal-Based Plans',
    description: 'Calorie and protein targets calculated for your specific goal',
  },
  {
    emoji: '📚',
    title: 'Exercise Library',
    description: '25+ curated movements with muscle group filtering',
  },
  {
    emoji: '🔐',
    title: 'Private & Local',
    description: 'Your data stays on your device. No subscriptions.',
  },
]

// ─── Geometric hero visual ────────────────────────────────────────────────────

function HeroVisual() {
  return (
    <div className="relative w-full max-w-sm mx-auto aspect-square select-none" aria-hidden="true">
      {/* Large lime circle */}
      <div className="absolute inset-[10%] rounded-full bg-lime opacity-90" />

      {/* Overlapping ring outer */}
      <div className="absolute inset-0 rounded-full border-[3px] border-ink/10" />

      {/* Offset ring */}
      <div className="absolute top-[5%] left-[15%] right-[-10%] bottom-[15%] rounded-full border-[2px] border-ink/15" />

      {/* Small accent circle top-right */}
      <div className="absolute top-[8%] right-[12%] size-10 rounded-full bg-ink/80" />

      {/* Geometric rectangle bottom-left */}
      <div className="absolute bottom-[12%] left-[8%] w-16 h-20 rounded-lg bg-ink/70 rotate-12" />

      {/* Small lime dot bottom-right */}
      <div className="absolute bottom-[20%] right-[18%] size-6 rounded-full bg-lime border-2 border-ink/20" />

      {/* Thin horizontal line */}
      <div className="absolute top-1/2 left-[5%] right-[5%] h-px bg-ink/10" />

      {/* Inner circle overlay */}
      <div className="absolute inset-[28%] rounded-full bg-canvas/30 backdrop-blur-sm border border-white/20" />

      {/* Center brand mark */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="font-display text-4xl font-semibold text-ink/90 tracking-tighter">FORGE</span>
      </div>
    </div>
  )
}

// ─── Landing Page ─────────────────────────────────────────────────────────────

export function LandingPage() {
  const { session } = useAuth()
  const navigate = useNavigate()

  if (session) return <Navigate to="/dashboard" replace />

  return (
    <div className="min-h-screen bg-canvas text-ink font-body">
      {/* ── Hero Section ──────────────────────────────────────────────────── */}
      <section className="min-h-screen flex flex-col">
        {/* Top Nav */}
        <nav className="flex items-center justify-between px-6 sm:px-10 py-5 border-b border-border/60">
          <span className="font-display text-2xl font-semibold text-ink tracking-tight">
            FORGE
          </span>

          <ul className="hidden md:flex items-center gap-8 text-sm text-muted">
            <li>
              <a href="#features" className="hover:text-ink transition-colors">
                Features
              </a>
            </li>
            <li>
              <a href="#cta" className="hover:text-ink transition-colors">
                About
              </a>
            </li>
          </ul>

          <button
            onClick={() => navigate('/sign-up')}
            className="bg-lime text-ink px-5 py-2 rounded-full text-sm font-semibold hover:opacity-90 active:scale-95 transition-all"
          >
            Get started
          </button>
        </nav>

        {/* Hero Content */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center px-6 sm:px-10 py-16 lg:py-0 max-w-6xl mx-auto w-full">
          {/* Left — Text */}
          <div className="flex flex-col gap-6">
            <span className="inline-block text-xs font-semibold text-lime uppercase tracking-widest">
              Premium Fitness Companion
            </span>

            <h1 className="font-display text-5xl sm:text-6xl leading-tight text-ink">
              Train smarter.
              <br />
              Eat better.
              <br />
              Progress daily.
            </h1>

            <p className="text-muted text-lg leading-relaxed max-w-md">
              Forge is an intelligent training tracker built for serious athletes. Set your goals,
              generate personalised sessions, and watch your progress unfold — week by week.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => navigate('/sign-up')}
                className="bg-lime text-ink px-8 py-4 rounded-full font-semibold text-lg hover:opacity-90 active:scale-95 transition-all"
              >
                Start for free
              </button>
              <a
                href="#features"
                className="text-ink underline underline-offset-4 text-sm font-medium hover:text-muted transition-colors"
              >
                See how it works
              </a>
            </div>
          </div>

          {/* Right — Visual */}
          <div className="flex items-center justify-center lg:justify-end">
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* ── Feature Grid ──────────────────────────────────────────────────── */}
      <section id="features" className="py-24 bg-surface">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 flex flex-col gap-12">
          {/* Section header */}
          <div className="flex flex-col gap-4">
            <span className="text-xs font-semibold text-muted tracking-widest uppercase">
              Everything you need
            </span>
            <h2 className="font-display text-4xl text-ink">Your complete training system</h2>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f) => (
              <div
                key={f.title}
                className="bg-canvas border border-border rounded-xl p-8 flex flex-col gap-3 hover:border-lime/40 transition-colors"
              >
                <span className="text-3xl" role="img" aria-label={f.title}>
                  {f.emoji}
                </span>
                <h3 className="font-display text-lg text-ink">{f.title}</h3>
                <p className="text-muted text-sm leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Section ───────────────────────────────────────────────────── */}
      <section id="cta" className="py-24 bg-ink text-canvas">
        <div className="max-w-2xl mx-auto px-6 sm:px-10 flex flex-col items-center text-center gap-6">
          <h2 className="font-display text-5xl leading-tight">Ready to start?</h2>
          <p className="text-canvas/60 text-lg leading-relaxed max-w-sm">
            Join athletes who train with intention. Your first session is one tap away.
          </p>
          <button
            onClick={() => navigate('/sign-up')}
            className="bg-lime text-ink px-10 py-4 rounded-full font-semibold text-lg hover:opacity-90 active:scale-95 transition-all mt-2"
          >
            Create your free account
          </button>
          <p className="text-canvas/40 text-xs">No credit card required</p>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      <footer className="bg-ink border-t border-canvas/10 px-6 sm:px-10 py-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between flex-wrap gap-4">
          <span className="font-display text-canvas/60 text-sm">FORGE &copy; 2025</span>
          <div className="flex gap-6 text-xs text-canvas/40">
            <Link to="/sign-in" className="hover:text-canvas/70 transition-colors">
              Sign in
            </Link>
            <Link to="/sign-up" className="hover:text-canvas/70 transition-colors">
              Sign up
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
