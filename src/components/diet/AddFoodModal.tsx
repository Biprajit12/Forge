import { useState, useMemo, useCallback } from 'react'
import { Search, X, Plus, ChevronLeft } from 'lucide-react'
import { FOOD_LIBRARY } from '../../data/mealPlans'
import { useDiet } from '../../contexts/DietContext'
import type { FoodItem, MealSlot } from '../../types'

interface AddFoodModalProps {
  date: string
  slot: MealSlot
  onClose: () => void
}

const SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
}

export default function AddFoodModal({ date, slot, onClose }: AddFoodModalProps) {
  const { addMealEntry } = useDiet()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<FoodItem | null>(null)
  const [servingGrams, setServingGrams] = useState(100)
  const [added, setAdded] = useState(false)

  const filtered = useMemo(() => {
    if (!query.trim()) return FOOD_LIBRARY.slice(0, 12)
    const q = query.toLowerCase()
    return FOOD_LIBRARY.filter((f) => f.name.toLowerCase().includes(q))
  }, [query])

  const preview = useMemo(() => {
    if (!selected) return null
    const ratio = servingGrams / 100
    return {
      calories: Math.round(selected.caloriesPer100g * ratio),
      protein: Math.round(selected.proteinPer100g * ratio * 10) / 10,
      carbs: Math.round(selected.carbsPer100g * ratio * 10) / 10,
      fat: Math.round(selected.fatPer100g * ratio * 10) / 10,
    }
  }, [selected, servingGrams])

  const handleAdd = useCallback(() => {
    if (!selected || servingGrams <= 0) return
    addMealEntry(date, slot, selected, servingGrams)
    setAdded(true)
    setTimeout(() => {
      onClose()
    }, 600)
  }, [selected, servingGrams, date, slot, addMealEntry, onClose])

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) onClose()
    },
    [onClose],
  )

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      style={{ background: 'oklch(0% 0 0 / 0.5)' }}
      onClick={handleBackdropClick}
    >
      <div
        className="w-full sm:max-w-lg bg-surface rounded-t-2xl sm:rounded-2xl border border-border shadow-2xl overflow-hidden"
        style={{ maxHeight: '90vh' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-border">
          <div className="flex items-center gap-3">
            {selected && (
              <button
                onClick={() => {
                  setSelected(null)
                  setAdded(false)
                }}
                className="p-1.5 rounded-lg hover:bg-border transition-colors"
                aria-label="Back to search"
              >
                <ChevronLeft className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
              </button>
            )}
            <div>
              <h2
                className="font-display text-lg font-semibold leading-tight"
                style={{ color: 'var(--color-ink)' }}
              >
                Add Food
              </h2>
              <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
                {SLOT_LABELS[slot]}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-border transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" style={{ color: 'var(--color-muted)' }} />
          </button>
        </div>

        <div className="overflow-y-auto" style={{ maxHeight: 'calc(90vh - 80px)' }}>
          {!selected ? (
            /* Search view */
            <div className="p-5">
              {/* Search input */}
              <div className="relative mb-4">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
                  style={{ color: 'var(--color-muted)' }}
                />
                <input
                  autoFocus
                  type="text"
                  placeholder="Search foods…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-border bg-canvas text-sm focus:outline-none focus:ring-2 focus:ring-lime/50 transition-shadow"
                  style={{ color: 'var(--color-ink)' }}
                />
              </div>

              {/* Food list */}
              <ul className="space-y-1.5">
                {filtered.length === 0 && (
                  <li
                    className="text-center py-8 text-sm"
                    style={{ color: 'var(--color-muted)' }}
                  >
                    No foods found for &ldquo;{query}&rdquo;
                  </li>
                )}
                {filtered.map((food) => (
                  <li key={food.id}>
                    <button
                      onClick={() => {
                        setSelected(food)
                        setServingGrams(food.servingGrams)
                      }}
                      className="w-full flex items-center justify-between px-4 py-3 rounded-xl hover:bg-canvas border border-transparent hover:border-border transition-all text-left group"
                    >
                      <div>
                        <p
                          className="text-sm font-medium"
                          style={{ color: 'var(--color-ink)' }}
                        >
                          {food.name}
                        </p>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--color-muted)' }}>
                          {food.caloriesPer100g} kcal · {food.proteinPer100g}g protein per 100g
                        </p>
                      </div>
                      <span
                        className="text-xs font-medium px-2.5 py-1 rounded-lg transition-colors group-hover:bg-lime group-hover:text-ink"
                        style={{
                          background: 'oklch(85% 0.2 120 / 0.15)',
                          color: 'var(--color-ink)',
                        }}
                      >
                        {food.servingGrams}g
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            /* Detail / serving size view */
            <div className="p-5 space-y-5">
              {/* Food name */}
              <div>
                <h3
                  className="font-display text-xl font-semibold"
                  style={{ color: 'var(--color-ink)' }}
                >
                  {selected.name}
                </h3>
                <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>
                  Per 100g: {selected.caloriesPer100g} kcal · P {selected.proteinPer100g}g · C{' '}
                  {selected.carbsPer100g}g · F {selected.fatPer100g}g
                </p>
              </div>

              {/* Serving size */}
              <div>
                <label
                  className="block text-xs font-semibold uppercase tracking-widest mb-2"
                  style={{ color: 'var(--color-muted)' }}
                >
                  Serving size (grams)
                </label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setServingGrams((g) => Math.max(5, g - 25))}
                    className="w-10 h-10 rounded-xl border border-border flex items-center justify-center text-lg font-medium hover:bg-canvas transition-colors"
                    style={{ color: 'var(--color-ink)' }}
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={5}
                    max={2000}
                    value={servingGrams}
                    onChange={(e) => setServingGrams(Math.max(5, Number(e.target.value)))}
                    className="flex-1 text-center py-2.5 rounded-xl border border-border bg-canvas text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-lime/50"
                    style={{ color: 'var(--color-ink)' }}
                  />
                  <button
                    onClick={() => setServingGrams((g) => g + 25)}
                    className="w-10 h-10 rounded-xl border border-border flex items-center justify-center text-lg font-medium hover:bg-canvas transition-colors"
                    style={{ color: 'var(--color-ink)' }}
                  >
                    +
                  </button>
                  <span className="text-sm" style={{ color: 'var(--color-muted)' }}>
                    g
                  </span>
                </div>
              </div>

              {/* Preview macros */}
              {preview && (
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: 'Calories', value: preview.calories, unit: 'kcal', color: 'oklch(85% 0.2 120)' },
                    { label: 'Protein', value: preview.protein, unit: 'g', color: 'oklch(70% 0.2 200)' },
                    { label: 'Carbs', value: preview.carbs, unit: 'g', color: 'oklch(75% 0.15 60)' },
                    { label: 'Fat', value: preview.fat, unit: 'g', color: 'oklch(70% 0.15 330)' },
                  ].map((m) => (
                    <div
                      key={m.label}
                      className="flex flex-col items-center gap-0.5 rounded-xl p-3 border border-border"
                      style={{ background: `${m.color}18` }}
                    >
                      <span
                        className="text-lg font-display font-semibold"
                        style={{ color: 'var(--color-ink)' }}
                      >
                        {m.value}
                      </span>
                      <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                        {m.unit}
                      </span>
                      <span
                        className="text-xs font-medium tracking-wider uppercase"
                        style={{ color: 'var(--color-muted)' }}
                      >
                        {m.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Add button */}
              <button
                onClick={handleAdd}
                disabled={added}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm transition-all"
                style={{
                  background: added
                    ? 'oklch(85% 0.2 120 / 0.5)'
                    : 'var(--color-lime)',
                  color: 'var(--color-ink)',
                }}
              >
                {added ? (
                  'Added!'
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Add to {SLOT_LABELS[slot]}
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
