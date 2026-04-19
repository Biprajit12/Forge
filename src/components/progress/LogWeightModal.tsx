import { useState } from 'react'
import { Modal } from '../ui/Modal'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'
import { useProgress } from '../../contexts/ProgressContext'

interface LogWeightModalProps {
  open: boolean
  onClose: () => void
}

export function LogWeightModal({ open, onClose }: LogWeightModalProps) {
  const { logWeight } = useProgress()
  const [weightStr, setWeightStr] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  function handleSave() {
    const kg = parseFloat(weightStr)
    if (isNaN(kg) || kg <= 0 || kg > 500) {
      setError('Please enter a valid weight between 1 and 500 kg')
      return
    }
    setError('')
    logWeight(kg, notes.trim() || undefined)
    setWeightStr('')
    setNotes('')
    onClose()
  }

  function handleClose() {
    setWeightStr('')
    setNotes('')
    setError('')
    onClose()
  }

  return (
    <Modal open={open} onClose={handleClose} title="Log today's weight" size="sm">
      <div className="flex flex-col gap-4">
        <Input
          label="Weight (kg)"
          type="number"
          step="0.1"
          min="1"
          max="500"
          placeholder="e.g. 75.5"
          value={weightStr}
          onChange={(e) => {
            setWeightStr(e.target.value)
            if (error) setError('')
          }}
          error={error}
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-ink" htmlFor="weight-notes">
            Notes{' '}
            <span className="text-muted font-normal">(optional)</span>
          </label>
          <textarea
            id="weight-notes"
            rows={3}
            placeholder="Morning, post-workout…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="bg-canvas border border-border rounded-md px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-lime focus:outline-none transition-colors resize-none w-full"
          />
        </div>

        <div className="flex gap-3 pt-1">
          <Button variant="ghost" size="md" className="flex-1" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="md"
            className="flex-1"
            onClick={handleSave}
            disabled={!weightStr}
          >
            Save
          </Button>
        </div>
      </div>
    </Modal>
  )
}
