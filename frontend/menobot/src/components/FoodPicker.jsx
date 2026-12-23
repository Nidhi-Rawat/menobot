import { useState } from 'react'
import { Button } from './ui'

// Common foods as buttons, plus a box for anything else. `value` is a list of food names.
function FoodPicker({ label, options, value, onChange }) {
  const [text, setText] = useState('')
  const known = options.map((option) => option.value)
  const custom = value.filter((item) => !known.includes(item)).map((item) => ({ value: item, label: item }))

  const toggle = (item) => onChange(value.includes(item) ? value.filter((other) => other !== item) : [...value, item])

  function add() {
    const items = text.toLowerCase().split(',').map((item) => item.trim().slice(0, 40)).filter((item) => item && !value.includes(item))
    if (items.length) onChange([...value, ...new Set(items)])
    setText('')
  }

  return (
    <fieldset>
      <legend className="text-sm font-medium text-slate-700">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {[...options, ...custom].map((option) => {
          const isOn = value.includes(option.value)
          return (
            <button
              key={option.value} type="button" aria-pressed={isOn} onClick={() => toggle(option.value)}
              className={`rounded-lg border px-3 py-2 text-sm ${isOn ? 'border-rose-600 bg-rose-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
            >
              {isOn ? '✓ ' : ''}{option.label}
            </button>
          )
        })}
      </div>
      <div className="mt-2 flex gap-2">
        <input
          value={text} onChange={(event) => setText(event.target.value)} onBlur={add} aria-label={`${label}: something else`} placeholder="Something else"
          onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); add() } }}
          className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm outline-none focus:border-rose-400"
        />
        <Button variant="secondary" className="!py-2" onClick={add}>Add</Button>
      </div>
    </fieldset>
  )
}

export default FoodPicker
