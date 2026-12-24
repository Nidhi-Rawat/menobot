import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../auth/context'
import { ALLERGY_OPTIONS, AVOID_OPTIONS, DIET_OPTIONS, FLOW_OPTIONS } from '../utils/options'
import FoodPicker from './FoodPicker'
import { Rail } from './Pad'
import { Button, Field, Notice, Select } from './ui'

const FLOW_CHOICES = [{ value: '', label: 'Not sure' }, ...FLOW_OPTIONS.slice(1)]
const toNumber = (value) => (value === '' ? null : Number(value))

function ProfileDialog({ onClose }) {
  const { user, updateProfile, deleteAccount } = useAuth()
  const dialogRef = useRef(null)
  const [form, setForm] = useState({
    name: user.name,
    diet: user.diet,
    typicalCycleLength: user.typicalCycleLength ?? '',
    typicalPeriodLength: user.typicalPeriodLength ?? '',
    usualFlow: user.usualFlow ?? '',
    avoidFoods: user.avoidFoods,
    allergies: user.allergies,
  })
  const [password, setPassword] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    dialogRef.current.showModal()
  }, [])

  const handleChange = ({ target }) => setForm((current) => ({ ...current, [target.name]: target.value }))

  async function run(action) {
    setIsBusy(true)
    setError('')
    try {
      await action()
      onClose()
    } catch (actionError) {
      setError(actionError.message)
      setIsBusy(false)
    }
  }

  function handleSave(event) {
    event.preventDefault()
    run(async () => {
      await updateProfile({
        ...form,
        typicalCycleLength: toNumber(form.typicalCycleLength),
        typicalPeriodLength: toNumber(form.typicalPeriodLength),
        usualFlow: toNumber(form.usualFlow),
      })
      window.location.reload() // every page then shows results for the new settings
    })
  }

  function handleDelete(event) {
    event.preventDefault()
    run(() => deleteAccount(password))
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-label="Profile and settings"
      className="on-paper m-auto w-[min(40rem,calc(100vw-2rem))] bg-paper backdrop:bg-rail/70"
    >
      <Rail />
      <div className="p-5 sm:p-8">
      <form onSubmit={handleSave}>
        <h2 className="text-xl text-fg">Profile and settings</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Name" name="name" value={form.name} onChange={handleChange} required maxLength={60} />
          <Field
            label="Usual cycle length (optional)" name="typicalCycleLength" type="number" min="15" max="90"
            value={form.typicalCycleLength} onChange={handleChange}
            hint="Used only until you have logged 2 periods."
          />
          <Field
            label="Usual period length in days (optional)" name="typicalPeriodLength" type="number" min="1" max="30"
            value={form.typicalPeriodLength} onChange={handleChange} hint="Used only until a logged period has both dates."
          />
          <Select label="Usual flow" name="usualFlow" value={form.usualFlow} onChange={handleChange} options={FLOW_CHOICES} />
          <Select label="Diet" name="diet" value={form.diet} onChange={handleChange} options={DIET_OPTIONS} />
        </div>
        <div className="mt-4 space-y-4">
          <FoodPicker label="Foods to avoid" options={AVOID_OPTIONS} value={form.avoidFoods} onChange={(avoidFoods) => setForm((current) => ({ ...current, avoidFoods }))} />
          <FoodPicker label="Allergies" options={ALLERGY_OPTIONS} value={form.allergies} onChange={(allergies) => setForm((current) => ({ ...current, allergies }))} />
        </div>
        <div className="mt-5 flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Close</Button>
          <Button type="submit" disabled={isBusy}>Save</Button>
        </div>
      </form>

      {error ? <div className="mt-4"><Notice>{error}</Notice></div> : null}

      <div className="mt-5 border-t border-line pt-4">
        {isDeleting ? (
          <form onSubmit={handleDelete}>
            <p className="text-sm text-fg">
              This permanently deletes your account, periods, flow, symptoms, PCOS answers, meal ideas and chats. It cannot be undone.
            </p>
            <Field
              label="Type your password to confirm" type="password" autoComplete="current-password" className="mt-3"
              value={password} onChange={(event) => setPassword(event.target.value)} required
            />
            <Button type="submit" variant="danger" className="mt-3" disabled={isBusy}>Delete my account forever</Button>
          </form>
        ) : (
          <Button variant="danger" onClick={() => setIsDeleting(true)}>Delete my account</Button>
        )}
      </div>
      </div>
    </dialog>
  )
}

export default ProfileDialog
