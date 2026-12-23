import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../auth/context'
import { DIET_OPTIONS, REGION_OPTIONS } from '../utils/options'
import { Button, Field, Notice, Select } from './ui'

function ProfileDialog({ onClose }) {
  const { user, updateProfile, deleteAccount } = useAuth()
  const dialogRef = useRef(null)
  const [form, setForm] = useState({
    name: user.name,
    region: user.region,
    diet: user.diet,
    typicalCycleLength: user.typicalCycleLength ?? '',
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
    const typicalCycleLength = form.typicalCycleLength === '' ? null : Number(form.typicalCycleLength)
    run(async () => {
      await updateProfile({ ...form, typicalCycleLength })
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
      className="m-auto w-[min(36rem,calc(100vw-2rem))] rounded-2xl bg-white p-5 shadow-2xl backdrop:bg-slate-950/40"
    >
      <form onSubmit={handleSave}>
        <h2 className="text-xl font-semibold text-slate-900">Profile and settings</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Name" name="name" value={form.name} onChange={handleChange} required maxLength={60} />
          <Field
            label="Usual cycle length (optional)" name="typicalCycleLength" type="number" min="15" max="90"
            value={form.typicalCycleLength} onChange={handleChange}
            hint="Used only until you have logged 2 periods."
          />
          <Select label="Food region" name="region" value={form.region} onChange={handleChange} options={REGION_OPTIONS} />
          <Select label="Diet" name="diet" value={form.diet} onChange={handleChange} options={DIET_OPTIONS} />
        </div>
        <div className="mt-5 flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Close</Button>
          <Button type="submit" disabled={isBusy}>Save</Button>
        </div>
      </form>

      {error ? <div className="mt-4"><Notice>{error}</Notice></div> : null}

      <div className="mt-5 border-t border-slate-200 pt-4">
        {isDeleting ? (
          <form onSubmit={handleDelete}>
            <p className="text-sm text-slate-700">
              This permanently deletes your account, periods, symptoms, PCOS answers and chats. It cannot be undone.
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
    </dialog>
  )
}

export default ProfileDialog
