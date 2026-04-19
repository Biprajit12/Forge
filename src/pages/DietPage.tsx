import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Trash2, ChevronDown, ChevronUp, Droplets, UtensilsCrossed } from 'lucide-react'
import { useDiet } from '../contexts/DietContext'
import MacroRings from '../components/diet/MacroRings'
import AddFoodModal from '../components/diet/AddFoodModal'
import { MEAL_PLANS } from '../data/mealPlans'
import { getItem, KEYS } from '../lib/localStorage'
import { todayISO, formatDate } from '../lib/utils'
import type { MealSlot, MealEntry, NutritionTargets, OnboardingData } from '../types'

const MEAL_SLOTS: { slot: MealSlot; label: string; emoji: string }[] = [
  { slot: 'breakfast', label: 'Breakfast', emoji: '🌅' },
  { slot: 'lunch', label: 'Lunch', emoji: '☀️' },
  { slot: 'dinner', label: 'Dinner', emoji: '🌙' },
  { slot: 'snack', label: 'Snacks', emoji: '🍎' },
]

const DEFAULT_TARGETS: NutritionTargets = {
  tdee: 2200,
  calorieTarget: 2200,
  proteinGrams: 160,
  carbGrams: 240,
  fatGrams: 65,
}

interface MealAccordionProps {
  slot: MealSlot
  label: string
  emoji: string
  entries: MealEntry[]
  date: string
  onRemove: (slot: MealSlot, id: string) => void
  onAdd: (slot: MealSlot) => void
}

function MealAccordion({ slot, label, emoji, entries, date: _date, onRemove, onAdd }: MealAccordionProps) {
  const [open, setOpen] = useState(true)

  const slotCalories = entries.reduce((sum, e) => sum + e.calories, 0)

  return (
    <div className="bg-surface border border-border rounded-xl overflow-hidden">
      {/* Accordion header */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-canvas transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="text-lg" aria-hidden="true">
            {emoji}
          </span>
          <span className="font-display text-base font-semibold" style={{ color: 'var(--color-ink)' }}>
            {label}
          </span>
          {entries.length > 0 && (
            <span
              className="text-xs font-medium px-2 py-0.5 rounded-full"
              style={{
                background: 'oklch(85% 0.2 120 / 0.2)',
                color: 'var(--color-ink)',
              }}
            >
              {slotCalories} kcal
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {entries.length === 0 && (
            <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
              Nothing logged
            </span>
          )}
          {open ? (
            <ChevronUp className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
          ) : (
            <ChevronDown className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
          )}
        </div>
      </button>

      {open && (
        <div className="border-t border-border">
          {/* Entry list */}
          {entries.length > 0 && (
            <ul className="divide-y divide-border">
              {entries.map((entry) => (
                <li key={entry.id} className="flex items-center gap-4 px-5 py-3 group">
                  <div className="flex-1 min-w-0">
                    <p
                      className="text-sm font-medium truncate"
                      style={{ color: 'var(--color-ink)' }}
                    >
                      {entry.foodName}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--color-muted)' }}>
                      {entry.servingGrams}g · P {entry.protein}g · C {entry.carbs}g · F {entry.fat}g
                    </p>
                  </div>
                  <span
                    className="text-sm font-semibold shrink-0"
                    style={{ color: 'var(--color-ink)' }}
                  >
                    {entry.calories} kcal
                  </span>
                  <button
                    onClick={() => onRemove(slot, entry.id)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-border transition-all"
                    aria-label={`Remove ${entry.foodName}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" style={{ color: 'var(--color-error)' }} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* Add food button */}
          <div className="px-5 py-3">
            <button
              onClick={() => onAdd(slot)}
              className="flex items-center gap-2 text-sm font-medium py-2 px-3 rounded-lg border border-dashed border-border hover:border-lime hover:bg-canvas transition-all w-full justify-center"
              style={{ color: 'var(--color-muted)' }}
            >
              <Plus className="w-4 h-4" />
              Add food to {label.toLowerCase()}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function DietPage() {
  const today = todayISO()
  const { getTodayLog, getTodayTotals, removeMealEntry } = useDiet()

  const targets = useMemo(
    () => getItem<NutritionTargets>(KEYS.TARGETS, DEFAULT_TARGETS),
    [],
  )

  const onboarding = useMemo(
    () => getItem<OnboardingData | null>(KEYS.ONBOARDING, null),
    [],
  )

  const todayLog = getTodayLog()
  const totals = getTodayTotals()

  const [activeModal, setActiveModal] = useState<MealSlot | null>(null)

  const suggestedPlan = useMemo(() => {
    const goal = onboarding?.goal ?? 'maintain'
    return MEAL_PLANS.find((p) => p.goal === goal) ?? MEAL_PLANS[2]
  }, [onboarding])

  function handleRemove(slot: MealSlot, id: string) {
    removeMealEntry(today, slot, id)
  }

  const showProteinNudge =
    targets.proteinGrams > 0 &&
    new Date().getHours() >= 12 &&
    totals.protein / targets.proteinGrams < 0.45

  return (
    <div className="min-h-screen" style={{ background: 'var(--color-canvas)' }}>
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">

        {/* Page heading */}
        <header>
          <p className="text-xs font-semibold tracking-widest uppercase" style={{ color: 'var(--color-muted)' }}>
            {formatDate(today)}
          </p>
          <h1 className="font-display text-4xl font-semibold mt-1" style={{ color: 'var(--color-ink)' }}>
            Nutrition
          </h1>
        </header>

        {showProteinNudge && (
          <div
            className="rounded-xl border border-lime/35 px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            style={{ background: 'oklch(85% 0.2 120 / 0.12)' }}
            role="status"
          >
            <p className="text-sm" style={{ color: 'var(--color-ink)' }}>
              <strong>Coach:</strong> protein is still under half your target today — log a lean meal or snack.
            </p>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveModal('snack')}
                className="text-xs font-semibold px-3 py-1.5 rounded-full bg-lime text-ink hover:opacity-90"
              >
                Log a snack
              </button>
              <Link
                to="/tools/metabolism"
                className="text-xs font-medium px-3 py-1.5 rounded-full border border-border hover:border-lime transition-colors"
                style={{ color: 'var(--color-muted)' }}
              >
                Metabolism tool
              </Link>
            </div>
          </div>
        )}

        {/* Macro rings card */}
        <section className="bg-surface border border-border rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold mb-6" style={{ color: 'var(--color-ink)' }}>
            Today&rsquo;s Progress
          </h2>
          <MacroRings
            calories={{ consumed: totals.calories, target: targets.calorieTarget }}
            protein={{ consumed: totals.protein, target: targets.proteinGrams }}
            carbs={{ consumed: totals.carbs, target: targets.carbGrams }}
            fat={{ consumed: totals.fat, target: targets.fatGrams }}
          />

          {/* Water reminder */}
          <div
            className="mt-5 flex items-center gap-2.5 px-4 py-3 rounded-xl border border-border"
            style={{ background: 'oklch(70% 0.2 200 / 0.06)' }}
          >
            <Droplets className="w-4 h-4 shrink-0" style={{ color: 'oklch(70% 0.2 200)' }} />
            <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
              Aim for <strong style={{ color: 'var(--color-ink)' }}>8–10 glasses</strong> of water today to support
              recovery and digestion.
            </p>
          </div>
        </section>

        {/* Meal log */}
        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold" style={{ color: 'var(--color-ink)' }}>
            Meal Log
          </h2>
          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
            Track everything you eat today. Click &ldquo;Add food&rdquo; to log a meal.
          </p>

          {MEAL_SLOTS.map(({ slot, label, emoji }) => (
            <MealAccordion
              key={slot}
              slot={slot}
              label={label}
              emoji={emoji}
              entries={todayLog?.meals[slot] ?? []}
              date={today}
              onRemove={handleRemove}
              onAdd={(s) => setActiveModal(s)}
            />
          ))}

          {/* Daily totals summary */}
          {totals.calories > 0 && (
            <div className="flex items-center justify-between px-5 py-4 bg-surface border border-border rounded-xl">
              <div className="flex items-center gap-2">
                <UtensilsCrossed className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
                <span className="text-sm font-medium" style={{ color: 'var(--color-muted)' }}>
                  Daily total
                </span>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <span style={{ color: 'var(--color-ink)' }}>
                  <strong>{Math.round(totals.calories)}</strong> kcal
                </span>
                <span style={{ color: 'var(--color-muted)' }}>
                  P {Math.round(totals.protein)}g
                </span>
                <span style={{ color: 'var(--color-muted)' }}>
                  C {Math.round(totals.carbs)}g
                </span>
                <span style={{ color: 'var(--color-muted)' }}>
                  F {Math.round(totals.fat)}g
                </span>
              </div>
            </div>
          )}
        </section>

        {/* Suggested meal plan */}
        <section className="space-y-4">
          <div>
            <h2 className="font-display text-xl font-semibold" style={{ color: 'var(--color-ink)' }}>
              Meal Plan Suggestion
            </h2>
            <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>
              Curated for your&nbsp;
              <span className="font-medium" style={{ color: 'var(--color-ink)' }}>
                {(onboarding?.goal ?? 'maintain').replace(/_/g, ' ')}
              </span>
              &nbsp;goal.
            </p>
          </div>

          <div className="bg-surface border border-border rounded-2xl overflow-hidden">
            {/* Plan header */}
            <div
              className="px-6 py-5 border-b border-border"
              style={{ background: 'oklch(85% 0.2 120 / 0.08)' }}
            >
              <h3
                className="font-display text-2xl font-semibold"
                style={{ color: 'var(--color-ink)' }}
              >
                {suggestedPlan.title}
              </h3>
              <p className="text-sm mt-1.5" style={{ color: 'var(--color-muted)' }}>
                {suggestedPlan.description}
              </p>

              {/* Plan macro summary */}
              <div className="flex flex-wrap gap-3 mt-4">
                {(() => {
                  const allMeals = Object.values(suggestedPlan.meals).flat()
                  const totCal = allMeals.reduce((s, m) => s + m.calories, 0)
                  const totPro = allMeals.reduce((s, m) => s + m.protein, 0)
                  const totCarb = allMeals.reduce((s, m) => s + m.carbs, 0)
                  const totFat = allMeals.reduce((s, m) => s + m.fat, 0)
                  return [
                    { label: 'Calories', value: `${totCal} kcal`, color: 'oklch(85% 0.2 120)' },
                    { label: 'Protein', value: `${totPro}g`, color: 'oklch(70% 0.2 200)' },
                    { label: 'Carbs', value: `${totCarb}g`, color: 'oklch(75% 0.15 60)' },
                    { label: 'Fat', value: `${totFat}g`, color: 'oklch(70% 0.15 330)' },
                  ].map((s) => (
                    <span
                      key={s.label}
                      className="text-xs font-semibold px-2.5 py-1 rounded-full"
                      style={{ background: `${s.color}25`, color: 'var(--color-ink)' }}
                    >
                      {s.label}: {s.value}
                    </span>
                  ))
                })()}
              </div>
            </div>

            {/* Meal cards */}
            <div className="divide-y divide-border">
              {MEAL_SLOTS.map(({ slot, label, emoji }) => {
                const mealItems = suggestedPlan.meals[slot] ?? []
                if (mealItems.length === 0) return null

                const slotCals = mealItems.reduce((s, m) => s + m.calories, 0)

                return (
                  <div key={slot} className="px-6 py-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--color-ink)' }}>
                        <span aria-hidden="true">{emoji}</span>
                        {label}
                      </span>
                      <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                        {slotCals} kcal
                      </span>
                    </div>
                    <ul className="space-y-2">
                      {mealItems.map((item, i) => (
                        <li key={i} className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <p className="text-sm font-medium" style={{ color: 'var(--color-ink)' }}>
                              {item.name}
                            </p>
                            <p className="text-xs mt-0.5" style={{ color: 'var(--color-muted)' }}>
                              P {item.protein}g · C {item.carbs}g · F {item.fat}g
                            </p>
                          </div>
                          <span
                            className="text-xs font-medium shrink-0 px-2 py-0.5 rounded-full"
                            style={{
                              background: 'oklch(85% 0.2 120 / 0.15)',
                              color: 'var(--color-ink)',
                            }}
                          >
                            {item.calories} kcal
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Bottom spacer for mobile nav */}
        <div className="h-16" />
      </div>

      {/* Add food modal */}
      {activeModal && (
        <AddFoodModal
          date={today}
          slot={activeModal}
          onClose={() => setActiveModal(null)}
        />
      )}
    </div>
  )
}
