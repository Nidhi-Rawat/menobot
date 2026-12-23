// One choice from a few options, each with a plain description.
function ChoiceCards({ name, legend, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={`flex cursor-pointer gap-3 rounded-xl border p-3 ${value === option.value ? 'border-rose-500 bg-rose-50' : 'border-slate-200 bg-white hover:bg-slate-50'}`}
          >
            <input type="radio" name={name} checked={value === option.value} onChange={() => onChange(option.value)} className="mt-1 accent-rose-600" />
            <span className="text-sm">
              <span className="font-semibold text-slate-900">{option.label}</span>
              {option.description ? <span className="block leading-6 text-slate-600">{option.description}</span> : null}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export default ChoiceCards
