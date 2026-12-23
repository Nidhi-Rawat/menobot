import { useState } from 'react'
import { addPeriod } from '../services/api'
import { formatDate } from '../utils/date'
import { Button, Notice } from './ui'

// Shown when bleeding is logged on a day outside every period. Nothing is created without a yes.
function NewPeriodQuestion({ date, onSaved, onClose }) {
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleYes() {
    setIsBusy(true)
    setError('')
    try {
      await addPeriod({ startDate: date, endDate: null })
      onSaved()
    } catch (saveError) {
      setError(saveError.message)
      setIsBusy(false)
    }
  }

  return (
    <Notice tone="sky">
      <p>Did a new period start on {formatDate(date)}?</p>
      {error ? <p className="mt-1 text-rose-700">{error}</p> : null}
      <div className="mt-2 flex flex-wrap gap-2">
        <Button className="!py-2" disabled={isBusy} onClick={handleYes}>Yes, it started</Button>
        <Button variant="secondary" className="!py-2" disabled={isBusy} onClick={onClose}>No, only save the flow</Button>
      </div>
    </Notice>
  )
}

export default NewPeriodQuestion
