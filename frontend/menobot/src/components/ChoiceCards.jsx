// One choice from a few options, each with a plain description.
function ChoiceCards({ name, legend, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={`flex cursor-pointer gap-3 border p-3 ${value === option.value ? 'border-fg bg-edge' : 'border-line hover:border-muted'}`}
          >
            <input type="radio" name={name} checked={value === option.value} onChange={() => onChange(option.value)} className="mt-1 accent-brick-dark" />
            <span className="text-sm">
              <span className="font-medium">{option.label}</span>
              {option.description ? <span className="block text-muted">{option.description}</span> : null}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export default ChoiceCards
